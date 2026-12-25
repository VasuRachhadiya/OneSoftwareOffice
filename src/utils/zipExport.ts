import JSZip from 'jszip';
import type { ProjectRecord } from '../types/office';

export async function exportProjectAsZip(project: ProjectRecord): Promise<void> {
  const zip = new JSZip();

  const fileEntries = Object.values(project.files);
  for (const file of fileEntries) {
    zip.file(file.path, file.content);
  }

  if (!project.files['index.html'] && project.previewHtml) {
    zip.file('index.html', project.previewHtml);
  }

  const slug = project.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'onesoftwareoffice-project';

  if (!project.files['package.json']) {
    zip.file(
      'package.json',
      JSON.stringify(
        {
          name: slug,
          version: '1.0.0',
          private: true,
          scripts: {
            start: 'npx serve .',
            dev: 'npx vite',
          },
          generatedBy: 'OneSoftwareOffice AI Studio',
          is_ai_generated: true,
          ai_generation_mode: project.mode,
        },
        null,
        2
      )
    );
  }

  if (!project.files['README.md']) {
    const fileList = fileEntries.map((f) => `- \`${f.path}\` (${f.author})`).join('\n');
    zip.file(
      'README.md',
      `# ${project.name}\n\n> **AI-Generated Notice (EU AI Act Art. 50):** Generated autonomously by **OneSoftwareOffice** (${project.mode === 'gemini' ? 'Google Gemini API' : 'Demo Simulation Mode'}). \`is_ai_generated: true\`. Review code, security, and copy before commercial production use.\n\n## Boss Command\n> ${project.prompt}\n\n## Architecture Summary\n${project.blueprintSummary}\n\n## Included Files\n${fileList}\n\n## Quick Start\nOpen \`index.html\` directly in any browser, or run \`npx serve .\` in this folder.\n`
    );
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
