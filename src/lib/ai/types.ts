export interface AIProviderConfig {
  id: string;
  name: string;
  code: string;
  api_key: string;
  model: string;
  base_url?: string;
  temperature?: number;
  max_tokens?: number;
}

export interface AIPromptTemplate {
  id: string;
  code: string;
  template: string;
  variables: string[];
}

export interface AIProviderAdapter {
  generate(prompt: string, config: AIProviderConfig): Promise<{ content: string; tokensUsed: number }>;
}

export interface AIJobRecord {
  id?: string;
  prompt_id: string;
  provider_id: string;
  status: 'Pending' | 'Running' | 'Completed' | 'Failed' | 'Cancelled';
  started_at?: string;
  completed_at?: string;
  tokens_used?: number;
  error_message?: string;
  created_at?: string;
  created_by?: string;
}

export interface GenerateOptions {
  promptCode: string;
  variables: Record<string, string>;
  providerCode?: string; // Optional override, otherwise uses default
  requireReview?: boolean; // Determines if result goes to ai_review_results or straight back
}
