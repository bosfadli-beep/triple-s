import { AIProviderAdapter, AIProviderConfig } from "../types";
import { TokenEstimator } from "../token-estimator";

export class OpenAIAdapter implements AIProviderAdapter {
  async generate(prompt: string, config: AIProviderConfig): Promise<{ content: string; tokensUsed: number }> {
    // In a real implementation, this would use the official openai sdk or fetch
    // fetch('https://api.openai.com/v1/chat/completions', { ... })

    console.log(`[OpenAI] Generating with model ${config.model}...`);

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simulate tokens used (Prompt tokens + generated tokens)
    const promptTokens = TokenEstimator.estimate(prompt);
    const generatedContent = `Simulated response from ${config.name} (${config.model}) for prompt length ${prompt.length}`;
    const generatedTokens = TokenEstimator.estimate(generatedContent);

    return {
      content: generatedContent,
      tokensUsed: promptTokens + generatedTokens
    };
  }
}
