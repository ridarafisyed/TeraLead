import { env } from '../config/env.js';
import { HttpError } from '../utils/http.js';
import type { AiGenerateInput, AiGenerateResult, AiProvider, AiReplySource } from './aiProvider.js';

function isAiReplySource(value: unknown): value is AiReplySource {
  return value === 'ai-service' || value === 'gemini' || value === 'huggingface' || value === 'mock' || value === 'openai';
}

export class HttpAiProvider implements AiProvider {
  async generate(input: AiGenerateInput): Promise<AiGenerateResult> {
    if (!env.AI_SERVICE_URL) {
      throw new HttpError(503, 'AI_UNAVAILABLE', 'AI service URL not configured');
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), env.AI_TIMEOUT_MS);

    try {
      const response = await fetch(`${env.AI_SERVICE_URL}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(env.AI_SERVICE_API_KEY ? { 'X-Api-Key': env.AI_SERVICE_API_KEY } : {})
        },
        body: JSON.stringify(input),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`AI service returned ${response.status}`);
      }

      const json = (await response.json()) as { reply?: string; source?: unknown; warning?: unknown };
      if (!json.reply) {
        throw new Error('AI service did not return reply');
      }
      return {
        reply: json.reply,
        source: isAiReplySource(json.source) ? json.source : 'ai-service',
        warning: typeof json.warning === 'string' && json.warning ? json.warning : undefined
      };
    } catch (error) {
      throw new HttpError(503, 'AI_UNAVAILABLE', `AI service failed: ${(error as Error).message}`);
    } finally {
      clearTimeout(timeout);
    }
  }
}
