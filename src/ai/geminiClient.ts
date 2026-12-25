import { GoogleGenAI } from '@google/genai';
import { safeLogError } from '../compliance/piiScrubber';

export interface StreamGeminiOptions {
  apiKey: string;
  model: string;
  systemInstruction: string;
  prompt: string;
  onChunk?: (chunk: string) => void;
  signal?: AbortSignal;
}

export async function streamGeminiText({
  apiKey,
  model,
  systemInstruction,
  prompt,
  onChunk,
  signal,
}: StreamGeminiOptions): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContentStream({
    model: model || 'gemini-2.5-flash',
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.7,
    },
  });

  let full = '';
  for await (const part of response) {
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const text = part.text ?? '';
    if (text) {
      full += text;
      onChunk?.(text);
    }
  }
  return full;
}

export async function testGeminiConnection(
  apiKey: string,
  model: string
): Promise<{ ok: boolean; message: string }> {
  try {
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const res = await ai.models.generateContent({
      model: model || 'gemini-2.5-flash',
      contents: 'Reply with exact phrase: OneSoftwareOffice Connected',
    });
    const text = (res.text ?? '').trim();
    return {
      ok: true,
      message: text ? `Connected (${model}): ${text.slice(0, 60)}` : `Connected (${model})`,
    };
  } catch (err) {
    const cleaned = safeLogError('gemini-test', err);
    return { ok: false, message: cleaned.slice(0, 180) };
  }
}
