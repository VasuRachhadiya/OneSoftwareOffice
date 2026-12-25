import type { ProjectRecord } from '../types/office';

/** Extracts a usable HTML document from a project record for sandboxed iframe srcDoc preview */
export function buildPreviewDocument(project: ProjectRecord | null): string {
  if (!project) {
    return `<!doctype html><html><body style="font-family:Inter,system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;margin:0;background:#f8fafc;color:#334155"><div style="text-align:center;max-width:440px;padding:32px"><h2 style="margin:0 0 8px;color:#0f172a">No Project Built Yet</h2><p style="margin:0;line-height:1.5">Give your 10 AI engineers a command from the Boss Command Bar below to generate a live interactive web app.</p></div></body></html>`;
  }

  const htmlFile = project.files['index.html']?.content ?? project.previewHtml ?? '';
  const cleaned = stripCodeFences(htmlFile);

  if (cleaned.toLowerCase().includes('<html') || cleaned.toLowerCase().includes('<!doctype')) {
    return cleaned;
  }

  const css = stripCodeFences(project.files['src/styles/design-tokens.css']?.content ?? '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(project.name)}</title>
<style>${css}\nbody{font-family:Inter,system-ui,sans-serif;margin:0;padding:32px;background:#f8fafc;color:#0f172a;}</style>
</head>
<body>
${cleaned || `<h1>${escapeHtml(project.name)}</h1><p>${escapeHtml(project.prompt)}</p>`}
</body>
</html>`;
}

export function stripCodeFences(text: string): string {
  const trimmed = text.trim();
  const match = trimmed.match(/^```[a-zA-Z]*\r?\n([\s\S]*?)\r?\n```$/);
  if (match) return match[1].trim();
  return trimmed;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
