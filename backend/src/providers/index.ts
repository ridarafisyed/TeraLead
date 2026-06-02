import { env } from '../config/env.js';
import type { AiProvider } from './aiProvider.js';
import { HttpAiProvider } from './httpAiProvider.js';
import { MockAiProvider } from './mockAiProvider.js';

const httpProvider = new HttpAiProvider();
const mockProvider = new MockAiProvider();

export const aiProvider: AiProvider = {
  async generate(input) {
    if (!env.AI_SERVICE_URL) {
      const fallback = await mockProvider.generate(input);
      return {
        ...fallback,
        warning: 'AI service is not configured, so this draft came from the local mock fallback.'
      };
    }

    try {
      return await httpProvider.generate(input);
    } catch {
      const fallback = await mockProvider.generate(input);
      return {
        ...fallback,
        warning: 'AI service is unavailable, so this draft came from the local mock fallback.'
      };
    }
  }
};
