import { AIProviderAdapter } from "./types";
import { OpenAIAdapter } from "./providers/openai-adapter";

/**
 * Factory to instantiate the correct provider adapter based on the provider code/model.
 */
export class ProviderFactory {
  static getAdapter(providerCode: string): AIProviderAdapter {
    const code = providerCode.toLowerCase();

    // In a real implementation, we would branch based on the provider code
    // Currently, we fallback to our generic/OpenAI adapter simulation
    if (code.includes('openai') || code === 'oai') {
      return new OpenAIAdapter();
    }
    if (code.includes('anthropic')) {
      // return new AnthropicAdapter();
      return new OpenAIAdapter();
    }
    if (code.includes('gemini')) {
       // return new GeminiAdapter();
       return new OpenAIAdapter();
    }

    // Fallback adapter
    return new OpenAIAdapter();
  }
}
