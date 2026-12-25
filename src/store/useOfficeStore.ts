import { create } from 'zustand';
import { EMPLOYEES, EMPLOYEE_MAP } from '../data/employees';
import { BREAK_WAYPOINTS, ROOM_PRESET_MAP } from '../data/rooms';
import { INITIAL_CLIENT_TICKETS } from '../data/templates';
import type {
  CabinId,
  ClientTicket,
  DataPulseEvent,
  EmployeeId,
  EmployeeRuntimeState,
  FacialExpression,
  GraphicsQuality,
  IntercomMessage,
  ProjectFile,
  ProjectRecord,
  RoomPresetId,
  TimeOfDayMode,
} from '../types/office';

const STORAGE_KEYS = {
  apiKey: 'oso_gemini_api_key',
  model: 'oso_gemini_model',
  demoMode: 'oso_demo_mode',
  quality: 'oso_graphics_quality',
  timeMode: 'oso_time_mode',
  projects: 'oso_project_history',
  prompts: 'oso_employee_prompts',
};

const safeLoad = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const safeSave = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota failures
  }
};

const loadRaw = (key: string, fallback = '') => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};

const saveRaw = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore
  }
};

const createInitialEmployees = (): Record<EmployeeId, EmployeeRuntimeState> => {
  const promptOverrides = safeLoad<Record<string, string>>(STORAGE_KEYS.prompts, {});
  const state = {} as Record<EmployeeId, EmployeeRuntimeState>;
  EMPLOYEES.forEach((emp, i) => {
    const startZone =
      emp.id === 'hr'
        ? 'hr'
        : emp.id === 'manager'
          ? 'manager'
          : emp.id === 'boss'
            ? 'boss'
            : emp.id === 'receptionist'
              ? 'reception'
              : emp.id === 'doorman'
                ? 'door'
                : 'desk';
    const isCasualBreak = false; // Keep every employee seated at their desk by default on load!
    const wp = isCasualBreak ? BREAK_WAYPOINTS[i % BREAK_WAYPOINTS.length] : null;
    state[emp.id] = {
      status: 'idle',
      expression: emp.id === 'doorman' || emp.id === 'receptionist' || emp.id === 'boss' ? 'happy' : 'relaxed',
      progress: 0,
      currentTask: emp.isBuilder
        ? 'Ready at workstation'
        : emp.id === 'boss'
          ? 'Reviewing studio KPIs & directing teams'
          : emp.id === 'hr'
            ? 'Tracking team roster & leave schedule'
            : emp.id === 'manager'
              ? 'Coordinating sprint deadlines & velocity'
              : emp.id === 'receptionist'
                ? 'Monitoring incoming client briefs'
                : 'Welcoming visitors & checking API link',
      thoughtLog: [
        `${emp.name} (${emp.shortRole}) online and synced with OneSoftwareOffice.`,
      ],
      outputText: '',
      outputLanguage: emp.primaryOutputPath?.endsWith('.json')
        ? 'json'
        : emp.primaryOutputPath?.endsWith('.css')
          ? 'css'
          : emp.primaryOutputPath?.endsWith('.sql')
            ? 'sql'
            : emp.primaryOutputPath?.endsWith('.html')
              ? 'html'
              : emp.primaryOutputPath?.endsWith('.tsx')
                ? 'tsx'
                : emp.primaryOutputPath?.endsWith('.ts')
                  ? 'typescript'
                  : 'markdown',
      outputFilePath: emp.primaryOutputPath ?? `notes/${emp.id}.md`,
      tasksCompleted: emp.isBuilder ? 0 : 1,
      lastUpdated: Date.now(),
      targetZone: wp ? wp.zone : startZone,
      targetPosition: wp ? wp.position : emp.homePosition,
      customPromptOverride: promptOverrides[emp.id] ?? '',
      activityHistory: ['Clocked in for studio shift'],
    };
  });
  return state;
};

export interface CameraTargetState {
  position: [number, number, number];
  target: [number, number, number];
  instant?: boolean;
  seq: number;
}

export interface OfficeStoreState {
  // Employees
  employees: Record<EmployeeId, EmployeeRuntimeState>;
  updateEmployee: (id: EmployeeId, patch: Partial<EmployeeRuntimeState>) => void;
  appendEmployeeLog: (id: EmployeeId, line: string) => void;
  appendEmployeeOutput: (id: EmployeeId, chunk: string) => void;
  setEmployeePromptOverride: (id: EmployeeId, prompt: string) => void;
  sendBuildersToDesks: () => void;
  assignIdleBreakZone: (id: EmployeeId) => void;
  markAllBuildersIdleOrBreak: () => void;

  // Project & Build Pipeline
  isBuilding: boolean;
  activeProjectId: string | null;
  currentProject: ProjectRecord | null;
  projectHistory: ProjectRecord[];
  setBuilding: (val: boolean) => void;
  startProjectRecord: (record: ProjectRecord) => void;
  updateCurrentProject: (patch: Partial<ProjectRecord>) => void;
  upsertProjectFile: (file: ProjectFile) => void;
  finalizeCurrentProject: (status: 'completed' | 'error') => void;
  loadProjectFromHistory: (id: string) => void;
  deleteProjectFromHistory: (id: string) => void;
  clearProjectHistory: () => void;

  // Visual 3D FX
  pulses: DataPulseEvent[];
  emitPulse: (from: [number, number, number], to: [number, number, number], color: string, label: string, durationMs?: number) => void;
  prunePulses: () => void;

  // Doors & Operations
  doorOpen: boolean;
  setDoorOpen: (open: boolean) => void;
  triggerDoorAutoCycle: () => void;
  cabinDoors: Record<CabinId, boolean>;
  insideCabin: CabinId | null;
  toggleCabinDoor: (cabin: CabinId) => void;
  enterCabinDoor: (cabin: CabinId) => void;
  exitCurrentCabin: () => void;
  recentArrivals: string[];
  logArrival: (entry: string) => void;

  // Intercom & Receptionist Tickets
  intercomLog: IntercomMessage[];
  latestToast: IntercomMessage | null;
  pushIntercom: (msg: Omit<IntercomMessage, 'id' | 'timestamp'>) => void;
  dismissToast: () => void;
  tickets: ClientTicket[];
  markTicketStatus: (id: string, status: ClientTicket['status']) => void;
  addCustomTicket: (ticket: Omit<ClientTicket, 'id' | 'receivedAt' | 'status'>) => ClientTicket;

  // Camera & Focus / Modals
  activeRoom: RoomPresetId;
  cameraRequest: CameraTargetState;
  panMode: boolean;
  setPanMode: (v: boolean) => void;
  goToRoom: (room: RoomPresetId) => void;
  focusEmployeeMonitor: (id: EmployeeId) => void;
  focusedEmployeeId: EmployeeId | null;
  workstationOpenId: EmployeeId | null;
  setWorkstationOpenId: (id: EmployeeId | null) => void;
  openHRPanel: boolean;
  setOpenHRPanel: (v: boolean) => void;
  openReceptionPanel: boolean;
  setOpenReceptionPanel: (v: boolean) => void;
  openDoormanPopover: boolean;
  setOpenDoormanPopover: (v: boolean) => void;
  openPreviewModal: boolean;
  setOpenPreviewModal: (v: boolean) => void;
  openSettingsModal: boolean;
  setOpenSettingsModal: (v: boolean) => void;
  openHistoryDrawer: boolean;
  setOpenHistoryDrawer: (v: boolean) => void;
  openIntercomDrawer: boolean;
  setOpenIntercomDrawer: (v: boolean) => void;
  closeAllOverlays: () => void;

  // Settings
  apiKey: string;
  modelName: string;
  demoMode: boolean;
  graphicsQuality: GraphicsQuality;
  timeOfDayMode: TimeOfDayMode;
  setApiKey: (key: string) => void;
  setModelName: (model: string) => void;
  setDemoMode: (val: boolean) => void;
  setGraphicsQuality: (q: GraphicsQuality) => void;
  setTimeOfDayMode: (m: TimeOfDayMode) => void;
}

const initialProjects = safeLoad<ProjectRecord[]>(STORAGE_KEYS.projects, []);
const initialPreset = ROOM_PRESET_MAP.full;
const storedApiKey = loadRaw(STORAGE_KEYS.apiKey, '');
const storedDemoMode = loadRaw(STORAGE_KEYS.demoMode, '') === '' ? !storedApiKey : loadRaw(STORAGE_KEYS.demoMode) === 'true';

let doorTimer: number | undefined;
let pulseCounter = 0;

export const useOfficeStore = create<OfficeStoreState>((set, get) => ({
  employees: createInitialEmployees(),

  updateEmployee: (id, patch) =>
    set((s) => ({
      employees: {
        ...s.employees,
        [id]: {
          ...s.employees[id],
          ...patch,
          lastUpdated: Date.now(),
        },
      },
    })),

  appendEmployeeLog: (id, line) =>
    set((s) => {
      const prev = s.employees[id];
      const nextLog = [...prev.thoughtLog, line].slice(-40);
      const nextHist = [line, ...prev.activityHistory].slice(0, 12);
      return {
        employees: {
          ...s.employees,
          [id]: { ...prev, thoughtLog: nextLog, activityHistory: nextHist, lastUpdated: Date.now() },
        },
      };
    }),

  appendEmployeeOutput: (id, chunk) =>
    set((s) => {
      const prev = s.employees[id];
      return {
        employees: {
          ...s.employees,
          [id]: { ...prev, outputText: prev.outputText + chunk, lastUpdated: Date.now() },
        },
      };
    }),

  setEmployeePromptOverride: (id, prompt) => {
    set((s) => {
      const next = {
        ...s.employees,
        [id]: { ...s.employees[id], customPromptOverride: prompt, lastUpdated: Date.now() },
      };
      const overrides: Record<string, string> = {};
      Object.entries(next).forEach(([key, val]) => {
        if (val.customPromptOverride.trim()) overrides[key] = val.customPromptOverride;
      });
      safeSave(STORAGE_KEYS.prompts, overrides);
      return { employees: next };
    });
  },

  sendBuildersToDesks: () =>
    set((s) => {
      const next = { ...s.employees };
      EMPLOYEES.forEach((emp) => {
        if (emp.isBuilder) {
          next[emp.id] = {
            ...next[emp.id],
            targetZone: 'desk',
            targetPosition: emp.homePosition,
          };
        }
      });
      return { employees: next };
    }),

  assignIdleBreakZone: (id) => {
    const emp = EMPLOYEE_MAP[id];
    if (!emp || !emp.isBuilder) return;
    const occupied = new Set(
      Object.values(get().employees)
        .filter((e) => e.targetZone !== 'desk')
        .map((e) => e.targetPosition.join(','))
    );
    const available = BREAK_WAYPOINTS.filter((wp) => !occupied.has(wp.position.join(',')));
    const wp =
      available.length > 0
        ? available[Math.floor(Math.random() * available.length)]
        : BREAK_WAYPOINTS[Math.floor(Math.random() * BREAK_WAYPOINTS.length)];
    const label =
      wp.zone === 'coffee'
        ? 'Grabbing coffee at the bar'
        : wp.zone === 'gaming'
          ? 'Unwinding in the gaming lounge'
          : 'Taking a lunch break';
    get().updateEmployee(id, {
      targetZone: wp.zone,
      targetPosition: wp.position,
      expression: 'relaxed',
      currentTask: label,
    });
  },

  markAllBuildersIdleOrBreak: () => {
    const builderIds = EMPLOYEES.filter((e) => e.isBuilder).map((e) => e.id);
    builderIds.forEach((id, idx) => {
      if (idx % 2 === 0) {
        get().assignIdleBreakZone(id);
      } else {
        get().updateEmployee(id, {
          targetZone: 'desk',
          targetPosition: EMPLOYEE_MAP[id].homePosition,
          expression: 'happy',
        });
      }
    });
  },

  // Project & Build Pipeline
  isBuilding: false,
  activeProjectId: initialProjects[0]?.id ?? null,
  currentProject: initialProjects[0] ?? null,
  projectHistory: initialProjects,

  setBuilding: (val) => set({ isBuilding: val }),

  startProjectRecord: (record) =>
    set((s) => ({
      activeProjectId: record.id,
      currentProject: record,
      isBuilding: true,
      projectHistory: [record, ...s.projectHistory.filter((p) => p.id !== record.id)].slice(0, 20),
    })),

  updateCurrentProject: (patch) =>
    set((s) => {
      if (!s.currentProject) return {};
      const updated: ProjectRecord = { ...s.currentProject, ...patch };
      const history = s.projectHistory.map((p) => (p.id === updated.id ? updated : p));
      return { currentProject: updated, projectHistory: history };
    }),

  upsertProjectFile: (file) =>
    set((s) => {
      if (!s.currentProject) return {};
      const updated: ProjectRecord = {
        ...s.currentProject,
        files: {
          ...s.currentProject.files,
          [file.path]: file,
        },
      };
      const history = s.projectHistory.map((p) => (p.id === updated.id ? updated : p));
      return { currentProject: updated, projectHistory: history };
    }),

  finalizeCurrentProject: (status) =>
    set((s) => {
      if (!s.currentProject) return { isBuilding: false };
      const updated: ProjectRecord = {
        ...s.currentProject,
        status,
        completedAt: Date.now(),
        pipelineStage: status === 'completed' ? 5 : s.currentProject.pipelineStage,
      };
      const history = [updated, ...s.projectHistory.filter((p) => p.id !== updated.id)].slice(0, 20);
      safeSave(STORAGE_KEYS.projects, history);
      return { isBuilding: false, currentProject: updated, projectHistory: history };
    }),

  loadProjectFromHistory: (id) => {
    const found = get().projectHistory.find((p) => p.id === id);
    if (!found) return;
    set({ currentProject: found, activeProjectId: found.id });
    Object.values(found.files).forEach((file) => {
      const emp = get().employees[file.author];
      if (emp) {
        get().updateEmployee(file.author, {
          status: 'done',
          expression: 'happy',
          progress: 100,
          outputText: file.content,
          outputFilePath: file.path,
          outputLanguage: file.language,
          currentTask: `Delivered ${file.path}`,
        });
      }
    });
  },

  deleteProjectFromHistory: (id) =>
    set((s) => {
      const history = s.projectHistory.filter((p) => p.id !== id);
      safeSave(STORAGE_KEYS.projects, history);
      const currentProject = s.currentProject?.id === id ? history[0] ?? null : s.currentProject;
      return { projectHistory: history, currentProject, activeProjectId: currentProject?.id ?? null };
    }),

  clearProjectHistory: () => {
    safeSave(STORAGE_KEYS.projects, []);
    set({ projectHistory: [], currentProject: null, activeProjectId: null });
  },

  // Pulses
  pulses: [],
  emitPulse: (from, to, color, label, durationMs = 1350) => {
    pulseCounter += 1;
    const pulse: DataPulseEvent = {
      id: `pulse-${Date.now()}-${pulseCounter}`,
      from,
      to,
      color,
      label,
      createdAt: Date.now(),
      durationMs,
    };
    set((s) => ({ pulses: [...s.pulses.slice(-24), pulse] }));
  },
  prunePulses: () =>
    set((s) => {
      const now = Date.now();
      const filtered = s.pulses.filter((p) => now - p.createdAt < p.durationMs + 250);
      return filtered.length === s.pulses.length ? {} : { pulses: filtered };
    }),

  // Door (ALL doors start CLOSED by default!)
  doorOpen: false,
  setDoorOpen: (open) => set({ doorOpen: open }),
  triggerDoorAutoCycle: () => {
    set({ doorOpen: true });
    if (doorTimer) window.clearTimeout(doorTimer);
    doorTimer = window.setTimeout(() => {
      set({ doorOpen: false });
    }, 5200);
  },
  cabinDoors: {
    boss: false,
    conference: false,
    server: false,
    hr: false,
    manager: false,
    restroom_men: false,
    restroom_women: false,
  },
  insideCabin: null,
  toggleCabinDoor: (cabin) =>
    set((s) => ({ cabinDoors: { ...s.cabinDoors, [cabin]: !s.cabinDoors[cabin] } })),
  enterCabinDoor: (cabin) => {
    const insideMap: Record<CabinId, { pos: [number, number, number]; target: [number, number, number]; room?: RoomPresetId }> = {
      boss: { pos: [-19.8, 2.25, -9.6], target: [-22.4, 1.15, -13.2], room: 'boss' },
      conference: { pos: [-17.8, 2.5, 3.3], target: [-24.0, 1.8, 3.3], room: 'conference' },
      server: { pos: [-21.0, 2.2, 14.0], target: [-23.8, 1.4, 16.4] },
      hr: { pos: [8.4, 2.25, -11.9], target: [7.85, 1.15, -15.2], room: 'hr' },
      manager: { pos: [15.6, 2.25, -11.9], target: [15.05, 1.15, -15.2], room: 'hr' },
      restroom_men: { pos: [21.4, 2.05, -12.1], target: [21.3, 1.25, -16.8] },
      restroom_women: { pos: [25.6, 2.05, -12.1], target: [25.7, 1.25, -16.8] },
    };
    const outsideMap: Record<CabinId, { pos: [number, number, number]; target: [number, number, number] }> = {
      boss: { pos: [-11.5, 3.4, -5.8], target: [-19.2, 1.4, -10.2] },
      conference: { pos: [-10.6, 3.2, 3.3], target: [-18.2, 1.5, 3.3] },
      server: { pos: [-15.2, 3.0, 16.6], target: [-22.4, 1.5, 16.4] },
      hr: { pos: [10.2, 3.1, -6.2], target: [8.2, 1.35, -12.8] },
      manager: { pos: [17.4, 3.1, -6.2], target: [15.2, 1.35, -12.8] },
      restroom_men: { pos: [21.4, 2.75, -7.8], target: [21.4, 1.5, -11.2] },
      restroom_women: { pos: [25.6, 2.75, -7.8], target: [25.6, 1.5, -11.2] },
    };

    const current = get().insideCabin;
    if (current === cabin) {
      // 2nd click: step back OUTSIDE and close the door!
      const out = outsideMap[cabin];
      set((s) => ({
        insideCabin: null,
        cabinDoors: { ...s.cabinDoors, [cabin]: false },
        cameraRequest: { position: out.pos, target: out.target, instant: false, seq: s.cameraRequest.seq + 1 },
      }));
      return;
    }

    // 1st click: open the door and glide smoothly INSIDE!
    const dest = insideMap[cabin];
    set((s) => ({
      insideCabin: cabin,
      cabinDoors: { ...s.cabinDoors, [cabin]: true },
      activeRoom: dest.room ?? s.activeRoom,
      focusedEmployeeId: null,
      workstationOpenId: null,
      cameraRequest: { position: dest.pos, target: dest.target, instant: false, seq: s.cameraRequest.seq + 1 },
    }));
  },
  exitCurrentCabin: () => {
    const cur = get().insideCabin;
    if (!cur) return;
    get().enterCabinDoor(cur);
  },
  recentArrivals: [
    '09:00 AM — Morning shift opened by Victor Kowalski',
    '09:12 AM — Client brief arrived: CloudFlow AI',
    '10:04 AM — Client brief arrived: Solstice Goods',
  ],
  logArrival: (entry) =>
    set((s) => {
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return { recentArrivals: [`${time} — ${entry}`, ...s.recentArrivals].slice(0, 12) };
    }),

  // Intercom & Tickets
  intercomLog: [
    {
      id: 'init-1',
      sender: 'doorman',
      senderName: 'Victor (Doorman)',
      text: 'Main glass doors active. OneSoftwareOffice is open and ready for your command, Boss.',
      kind: 'arrival',
      timestamp: Date.now() - 42000,
    },
    {
      id: 'init-2',
      sender: 'receptionist',
      senderName: 'Aanya (Reception)',
      text: '4 client website briefs are waiting in the front-desk inbox. Click me or type a command below!',
      kind: 'info',
      timestamp: Date.now() - 18000,
    },
  ],
  latestToast: null,
  pushIntercom: (msg) => {
    const entry: IntercomMessage = {
      ...msg,
      id: `ic-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
    };
    set((s) => ({
      intercomLog: [entry, ...s.intercomLog].slice(0, 50),
      latestToast: entry,
    }));
  },
  dismissToast: () => set({ latestToast: null }),

  tickets: INITIAL_CLIENT_TICKETS,
  markTicketStatus: (id, status) =>
    set((s) => ({
      tickets: s.tickets.map((t) => (t.id === id ? { ...t, status } : t)),
    })),
  addCustomTicket: (ticket) => {
    const created: ClientTicket = {
      ...ticket,
      id: `ticket-${Date.now()}`,
      receivedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
    };
    set((s) => ({ tickets: [created, ...s.tickets] }));
    return created;
  },

  // Camera & UI overlays
  activeRoom: 'full',
  cameraRequest: {
    position: initialPreset.position,
    target: initialPreset.target,
    instant: true,
    seq: 1,
  },
  panMode: false,
  setPanMode: (v) => set({ panMode: v }),

  goToRoom: (room) => {
    const preset = ROOM_PRESET_MAP[room];
    set((s) => ({
      activeRoom: room,
      insideCabin: null,
      cabinDoors:
        room === 'full' || room === 'workstations' || room === 'reception' || room === 'lounge'
          ? {
              boss: false,
              conference: false,
              server: false,
              hr: false,
              manager: false,
              restroom_men: false,
              restroom_women: false,
            }
          : s.cabinDoors,
      focusedEmployeeId: null,
      workstationOpenId: null,
      cameraRequest: {
        position: preset.position,
        target: preset.target,
        instant: false,
        seq: s.cameraRequest.seq + 1,
      },
    }));
  },

  focusEmployeeMonitor: (id) => {
    const emp = EMPLOYEE_MAP[id];
    if (!emp) return;
    if (id === 'boss') {
      get().goToRoom('boss');
      return;
    }
    if (id === 'hr' || id === 'manager') {
      get().goToRoom('hr');
      set({ openHRPanel: true, openReceptionPanel: false, openDoormanPopover: false });
      return;
    }
    if (id === 'receptionist') {
      get().goToRoom('reception');
      set({ openReceptionPanel: true, openHRPanel: false, openDoormanPopover: false });
      return;
    }
    if (id === 'doorman') {
      get().goToRoom('reception');
      get().triggerDoorAutoCycle();
      set({ openDoormanPopover: true, openHRPanel: false, openReceptionPanel: false });
      return;
    }

    const mon = emp.monitorPosition ?? emp.homePosition;
    const norm = emp.monitorNormal ?? [0, 0, 1];
    const camPos: [number, number, number] = [
      mon[0] + norm[0] * 1.45,
      mon[1] + 0.14,
      mon[2] + norm[2] * 1.45,
    ];
    set((s) => ({
      focusedEmployeeId: id,
      openHRPanel: false,
      openReceptionPanel: false,
      openDoormanPopover: false,
      cameraRequest: {
        position: camPos,
        target: mon,
        instant: false,
        seq: s.cameraRequest.seq + 1,
      },
    }));
  },

  focusedEmployeeId: null,
  workstationOpenId: null,
  setWorkstationOpenId: (id) =>
    set((s) => ({
      workstationOpenId: id,
      focusedEmployeeId: id,
      cameraRequest:
        id === null
          ? {
              position: ROOM_PRESET_MAP[s.activeRoom].position,
              target: ROOM_PRESET_MAP[s.activeRoom].target,
              instant: false,
              seq: s.cameraRequest.seq + 1,
            }
          : s.cameraRequest,
    })),

  openHRPanel: false,
  setOpenHRPanel: (v) => set({ openHRPanel: v }),
  openReceptionPanel: false,
  setOpenReceptionPanel: (v) => set({ openReceptionPanel: v }),
  openDoormanPopover: false,
  setOpenDoormanPopover: (v) => set({ openDoormanPopover: v }),
  openPreviewModal: false,
  setOpenPreviewModal: (v) => set({ openPreviewModal: v }),
  openSettingsModal: false,
  setOpenSettingsModal: (v) => set({ openSettingsModal: v }),
  openHistoryDrawer: false,
  setOpenHistoryDrawer: (v) => set({ openHistoryDrawer: v }),
  openIntercomDrawer: false,
  setOpenIntercomDrawer: (v) => set({ openIntercomDrawer: v }),
  closeAllOverlays: () =>
    set({
      openHRPanel: false,
      openReceptionPanel: false,
      openDoormanPopover: false,
      openPreviewModal: false,
      openSettingsModal: false,
      openHistoryDrawer: false,
      openIntercomDrawer: false,
    }),

  // Settings
  apiKey: storedApiKey,
  modelName: loadRaw(STORAGE_KEYS.model, 'gemini-2.5-flash'),
  demoMode: storedDemoMode,
  graphicsQuality: safeLoad<GraphicsQuality>(STORAGE_KEYS.quality, 'balanced'),
  timeOfDayMode: safeLoad<TimeOfDayMode>(STORAGE_KEYS.timeMode, 'auto'),

  setApiKey: (key) => {
    saveRaw(STORAGE_KEYS.apiKey, key);
    set({ apiKey: key });
    if (key.trim() && get().demoMode) {
      saveRaw(STORAGE_KEYS.demoMode, 'false');
      set({ demoMode: false });
    }
  },
  setModelName: (model) => {
    saveRaw(STORAGE_KEYS.model, model);
    set({ modelName: model });
  },
  setDemoMode: (val) => {
    saveRaw(STORAGE_KEYS.demoMode, String(val));
    set({ demoMode: val });
  },
  setGraphicsQuality: (q) => {
    safeSave(STORAGE_KEYS.quality, q);
    set({ graphicsQuality: q });
  },
  setTimeOfDayMode: (m) => {
    safeSave(STORAGE_KEYS.timeMode, m);
    set({ timeOfDayMode: m });
  },
}));

export function getMoodLabel(expr: FacialExpression): string {
  switch (expr) {
    case 'focused':
      return 'Focused';
    case 'happy':
      return 'Happy';
    case 'thinking':
      return 'Thinking';
    case 'celebrating':
      return 'Celebrating';
    case 'relaxed':
      return 'Relaxed';
  }
}
