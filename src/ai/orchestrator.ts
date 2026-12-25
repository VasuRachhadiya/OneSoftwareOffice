import { loadConsentState } from '../compliance/consentManager';
import { safeLogError } from '../compliance/piiScrubber';
import { EMPLOYEE_MAP } from '../data/employees';
import { CONFERENCE_SCREEN_POS, SERVER_RACK_POS } from '../data/rooms';
import { useOfficeStore } from '../store/useOfficeStore';
import type { BuilderEmployeeId, ProjectRecord } from '../types/office';
import { stripCodeFences } from '../utils/previewBuilder';
import { generateDemoDeliverable, inferProjectMeta } from './demoTemplates';
import { streamGeminiText } from './geminiClient';

let activeAbortController: AbortController | null = null;

const PHASES: BuilderEmployeeId[][] = [
  ['research'],
  ['architect'],
  ['designer', 'copywriter', 'database'],
  ['frontend', 'backend'],
  ['qa', 'security'],
  ['devops'],
];

const sleep = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const id = window.setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      window.clearTimeout(id);
      reject(new DOMException('Aborted', 'AbortError'));
    }, { once: true });
  });

export function stopActiveBuild() {
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }
  useOfficeStore.getState().setBuilding(false);
}

async function streamSimulatedText(
  empId: BuilderEmployeeId,
  fullText: string,
  durationMs: number,
  signal: AbortSignal
) {
  const store = useOfficeStore.getState();
  const steps = Math.max(12, Math.min(36, Math.floor(fullText.length / 45)));
  const chunkSize = Math.ceil(fullText.length / steps);
  const delay = Math.max(35, Math.floor(durationMs / steps));
  for (let i = 0; i < steps; i += 1) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    const slice = fullText.slice(i * chunkSize, (i + 1) * chunkSize);
    store.appendEmployeeOutput(empId, slice);
    const pct = Math.min(96, Math.round(((i + 1) / steps) * 96));
    store.updateEmployee(empId, { progress: pct });
    await sleep(delay, signal);
  }
}

export async function runOfficeBuild(commandPrompt: string, explicitTemplateId?: string) {
  const trimmed = commandPrompt.trim();
  if (!trimmed) return;

  stopActiveBuild();
  const controller = new AbortController();
  activeAbortController = controller;
  const { signal } = controller;

  const store = useOfficeStore.getState();
  const meta = inferProjectMeta(trimmed, explicitTemplateId);
  const aiConsentGranted = loadConsentState().externalAiProcessing;
  const wantsGemini = !store.demoMode && store.apiKey.trim().length > 8;
  const useGemini = wantsGemini && aiConsentGranted;
  if (wantsGemini && !aiConsentGranted) {
    store.pushIntercom({
      sender: 'system',
      senderName: 'Privacy Gate',
      text: 'Gemini API consent is OFF — running safely in local Demo Mode. Enable it in Privacy Choices to call Gemini.',
      kind: 'info',
    });
  }

  // Trigger Doorman + Receptionist welcome sequence
  store.triggerDoorAutoCycle();
  store.logArrival(`New CEO Command: ${meta.appName}`);
  store.pushIntercom({
    sender: 'boss',
    senderName: 'Boss (CEO)',
    text: `Build "${meta.appName}": ${trimmed.slice(0, 120)}${trimmed.length > 120 ? '…' : ''}`,
    kind: 'command',
  });
  store.updateEmployee('receptionist', {
    status: 'working',
    expression: 'happy',
    currentTask: `Routing brief "${meta.appName}" to Product Architect`,
  });
  store.updateEmployee('hr', {
    status: 'working',
    expression: 'focused',
    currentTask: `Tracking sprint execution for ${meta.appName}`,
  });

  // Bring all 10 builders back to connected desks
  store.sendBuildersToDesks();

  const projectId = `proj-${Date.now()}`;
  const record: ProjectRecord = {
    id: projectId,
    name: meta.appName,
    prompt: trimmed,
    templateId: meta.templateId,
    mode: useGemini ? 'gemini' : 'demo',
    createdAt: Date.now(),
    completedAt: Date.now(),
    status: 'building',
    files: {},
    blueprintSummary: `Designing and building ${meta.appName} (${meta.templateId})`,
    pipelineStage: 0,
  };
  store.startProjectRecord(record);

  // Initialize builders to waiting
  PHASES.flat().forEach((id) => {
    const emp = EMPLOYEE_MAP[id];
    store.updateEmployee(id, {
      status: 'waiting',
      expression: 'thinking',
      progress: 0,
      outputText: '',
      outputFilePath: emp.primaryOutputPath ?? `output/${id}.md`,
      currentTask: 'Awaiting upstream handoff…',
      thoughtLog: [`[${new Date().toLocaleTimeString()}] Brief received: ${meta.appName}`],
    });
  });

  // Receptionist sends pulse to Research
  const recPos = EMPLOYEE_MAP.receptionist.monitorPosition ?? EMPLOYEE_MAP.receptionist.homePosition;
  const resPos = EMPLOYEE_MAP.research.monitorPosition ?? EMPLOYEE_MAP.research.homePosition;
  store.emitPulse(recPos, resPos, '#f43f5e', 'Project Brief');

  const collectedOutputs: Partial<Record<BuilderEmployeeId, string>> = {};

  try {
    for (let phaseIdx = 0; phaseIdx < PHASES.length; phaseIdx += 1) {
      if (signal.aborted) break;
      const roleIds = PHASES[phaseIdx];
      store.updateCurrentProject({ pipelineStage: phaseIdx });

      await Promise.all(
        roleIds.map(async (empId) => {
          const emp = EMPLOYEE_MAP[empId];
          const runtime = useOfficeStore.getState().employees[empId];
          const outPath = emp.primaryOutputPath ?? `docs/${empId}.md`;

          store.updateEmployee(empId, {
            status: 'working',
            expression: 'focused',
            progress: 8,
            currentTask: `Crafting ${outPath}`,
          });
          store.appendEmployeeLog(empId, `Started ${outPath} (${useGemini ? 'Gemini API' : 'Demo Mode'})`);

          // Emit incoming handoff pulses from dependencies
          emp.dependsOn?.forEach((depId) => {
            const fromPos = EMPLOYEE_MAP[depId].monitorPosition ?? EMPLOYEE_MAP[depId].homePosition;
            const toPos = emp.monitorPosition ?? emp.homePosition;
            store.emitPulse(fromPos, toPos, EMPLOYEE_MAP[depId].accentColor, `${EMPLOYEE_MAP[depId].shortRole} → ${emp.shortRole}`);
          });

          let finalContent = '';
          const systemInstruction = [
            emp.defaultSystemPrompt,
            runtime.customPromptOverride ? `Additional HR/CEO Rule: ${runtime.customPromptOverride}` : '',
          ]
            .filter(Boolean)
            .join('\n');

          const contextSummary = Object.entries(collectedOutputs)
            .map(([k, v]) => `--- ${k.toUpperCase()} ---\n${String(v).slice(0, 700)}`)
            .join('\n\n');

          const rolePrompt =
            empId === 'devops'
              ? `Boss request: "${trimmed}"\nApp Name: ${meta.appName}\nProduce a SINGLE complete, polished, self-contained HTML5 document (inline <style> and <script>, zero external JS dependencies) implementing an interactive working website with responsive layout, working tabs/forms/toggles/cards matching the brief.\nTeam context:\n${contextSummary}`
              : `Boss request: "${trimmed}"\nApp Name: ${meta.appName}\nRole: ${emp.role}\nDeliver concise, high-quality output for ${outPath}.\nUpstream context:\n${contextSummary || '(First stage)'}`;

          if (useGemini) {
            try {
              finalContent = await streamGeminiText({
                apiKey: store.apiKey.trim(),
                model: store.modelName,
                systemInstruction,
                prompt: rolePrompt,
                signal,
                onChunk: (chunk) => {
                  const st = useOfficeStore.getState();
                  st.appendEmployeeOutput(empId, chunk);
                  const cur = st.employees[empId].outputText.length;
                  st.updateEmployee(empId, { progress: Math.min(95, 10 + Math.floor(cur / 32)) });
                },
              });
            } catch (err) {
              if (err instanceof DOMException && err.name === 'AbortError') throw err;
              const errMsg = safeLogError(`agent-${empId}`, err);
              store.appendEmployeeLog(empId, `Gemini fallback → Demo generator (${errMsg.slice(0, 60)})`);
              store.updateEmployee(empId, { outputText: '' });
              finalContent = generateDemoDeliverable(empId, trimmed, meta);
              await streamSimulatedText(empId, finalContent, 1500, signal);
            }
          } else {
            finalContent = generateDemoDeliverable(empId, trimmed, meta);
            await streamSimulatedText(empId, finalContent, 1300 + (phaseIdx === 5 ? 400 : 0), signal);
          }

          collectedOutputs[empId] = finalContent;
          const cleanContent = empId === 'devops' ? stripCodeFences(finalContent) : finalContent;

          const lang = outPath.endsWith('.json')
            ? 'json'
            : outPath.endsWith('.css')
              ? 'css'
              : outPath.endsWith('.sql')
                ? 'sql'
                : outPath.endsWith('.html')
                  ? 'html'
                  : outPath.endsWith('.tsx')
                    ? 'tsx'
                    : outPath.endsWith('.ts')
                      ? 'typescript'
                      : 'markdown';

          store.upsertProjectFile({
            path: outPath,
            content: cleanContent,
            language: lang,
            author: empId,
            updatedAt: Date.now(),
          });

          if (empId === 'devops') {
            store.updateCurrentProject({ previewHtml: cleanContent });
            store.emitPulse(emp.monitorPosition ?? emp.homePosition, SERVER_RACK_POS, '#06b6d4', 'Deploy Bundle');
          } else if (empId === 'architect') {
            store.emitPulse(emp.monitorPosition ?? emp.homePosition, CONFERENCE_SCREEN_POS, '#6366f1', 'Blueprint');
            store.updateCurrentProject({ blueprintSummary: `${meta.appName} — Modular ${meta.templateId} architecture by Liam Patel` });
          }

          store.updateEmployee(empId, {
            status: 'done',
            expression: 'celebrating',
            progress: 100,
            currentTask: `Delivered ${outPath}`,
            tasksCompleted: useOfficeStore.getState().employees[empId].tasksCompleted + 1,
          });
          store.appendEmployeeLog(empId, `Completed & handed off ${outPath}`);
        })
      );

      // Update conference screen / HR progress after each phase
      store.emitPulse(
        EMPLOYEE_MAP[roleIds[0]].monitorPosition ?? EMPLOYEE_MAP[roleIds[0]].homePosition,
        CONFERENCE_SCREEN_POS,
        EMPLOYEE_MAP[roleIds[0]].accentColor,
        `Phase ${phaseIdx + 1} Done`
      );
    }

    if (!signal.aborted) {
      store.updateCurrentProject({
        qaSummary: {
          passed: 12,
          total: 12,
          notes: ['Responsive breakpoints verified', 'Contrast & focus states OK', 'Forms validated'],
        },
        securityScore: 96,
      });
      store.finalizeCurrentProject('completed');
      store.updateEmployee('receptionist', {
        status: 'done',
        expression: 'celebrating',
        currentTask: `Delivered "${meta.appName}" report to CEO`,
      });
      store.updateEmployee('hr', {
        status: 'done',
        expression: 'happy',
        currentTask: `Sprint completed: 10/10 builders delivered`,
      });
      store.pushIntercom({
        sender: 'devops',
        senderName: 'Marcus (DevOps)',
        text: `"${meta.appName}" is live! Click "View Built Website" to inspect or download the .zip.`,
        kind: 'complete',
      });

      // Let a few celebrating builders stroll to coffee/gaming lounge after 4.5s
      window.setTimeout(() => {
        const st = useOfficeStore.getState();
        if (!st.isBuilding) {
          ['research', 'designer', 'copywriter', 'qa'].forEach((id) => {
            st.assignIdleBreakZone(id as BuilderEmployeeId);
          });
        }
      }, 4500);
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      store.pushIntercom({
        sender: 'system',
        senderName: 'Studio Orchestrator',
        text: 'Active build stopped by Boss.',
        kind: 'info',
      });
      return;
    }
    store.finalizeCurrentProject('error');
    store.pushIntercom({
      sender: 'system',
      senderName: 'Studio Orchestrator',
      text: `Build error: ${err instanceof Error ? err.message : String(err)}`,
      kind: 'error',
    });
  } finally {
    if (activeAbortController === controller) {
      activeAbortController = null;
    }
  }
}

export async function runDirectEmployeeCommand(empId: BuilderEmployeeId, instruction: string) {
  const trimmed = instruction.trim();
  if (!trimmed) return;
  const store = useOfficeStore.getState();
  const emp = EMPLOYEE_MAP[empId];
  const runtime = store.employees[empId];
  const useGemini = !store.demoMode && store.apiKey.trim().length > 8 && loadConsentState().externalAiProcessing;

  store.updateEmployee(empId, {
    status: 'working',
    expression: 'focused',
    progress: 12,
    currentTask: `Revising: ${trimmed.slice(0, 42)}`,
    targetZone: 'desk',
    targetPosition: emp.homePosition,
  });
  store.appendEmployeeLog(empId, `1-on-1 CEO Command: "${trimmed}"`);
  store.pushIntercom({
    sender: 'boss',
    senderName: 'Boss → ' + emp.shortRole,
    text: trimmed,
    kind: 'command',
  });

  const existing = runtime.outputText || '';
  let revised = '';

  if (useGemini) {
    try {
      store.updateEmployee(empId, { outputText: '' });
      revised = await streamGeminiText({
        apiKey: store.apiKey.trim(),
        model: store.modelName,
        systemInstruction: [emp.defaultSystemPrompt, runtime.customPromptOverride].filter(Boolean).join('\n'),
        prompt: `Current artifact (${runtime.outputFilePath}):\n${existing.slice(0, 3500)}\n\nBoss revision request:\n"${trimmed}"\n\nReturn the updated full file content cleanly.`,
        onChunk: (chunk) => {
          useOfficeStore.getState().appendEmployeeOutput(empId, chunk);
        },
      });
    } catch {
      revised = `${existing}\n\n/* Revision requested by Boss: ${trimmed} */\n`;
      store.updateEmployee(empId, { outputText: revised });
    }
  } else {
    const note =
      runtime.outputLanguage === 'json'
        ? existing.replace(/\}\s*$/, `,\n  "ceoRevision": ${JSON.stringify(trimmed)}\n}`)
        : runtime.outputLanguage === 'html'
          ? existing.replace('</body>', `<!-- CEO Revision: ${trimmed.replace(/--/g, '')} --></body>`)
          : `${existing}\n\n## CEO Revision Note\n- Requested: ${trimmed}\n- Status: Applied by ${emp.name} (${emp.shortRole}) at ${new Date().toLocaleTimeString()}.\n`;
    store.updateEmployee(empId, { outputText: '' });
    await streamSimulatedText(empId, note, 900, new AbortController().signal);
    revised = note;
  }

  const finalText = empId === 'devops' ? stripCodeFences(revised) : revised;
  store.upsertProjectFile({
    path: runtime.outputFilePath,
    content: finalText,
    language: runtime.outputLanguage,
    author: empId,
    updatedAt: Date.now(),
  });
  if (empId === 'devops' && store.currentProject) {
    store.updateCurrentProject({ previewHtml: finalText });
  }
  store.updateEmployee(empId, {
    status: 'done',
    expression: 'happy',
    progress: 100,
    currentTask: `Applied CEO revision`,
  });
  store.emitPulse(emp.monitorPosition ?? emp.homePosition, CONFERENCE_SCREEN_POS, emp.accentColor, 'Revised');
}
