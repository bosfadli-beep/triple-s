export type AIProvider = {
  id: string;
  name: string;
  code: string;
  status: string;
  api_key: string;
  model: string;
  base_url: string | null;
  temperature: number;
  max_tokens: number;
  created_at?: string;
};

export type AIPrompt = {
  id: string;
  code: string;
  name: string;
  template: string;
  category: string;
  variables: string[];
  status: string;
  created_at?: string;
};

export type AIJob = {
  id: string;
  prompt_id: string | null;
  provider_id: string | null;
  status: 'Pending' | 'Processing' | 'Completed' | 'Failed';
  started_at: string | null;
  completed_at: string | null;
  tokens_used: number;
  error_message: string | null;
  created_at: string;
  ai_prompts?: { name: string, code: string } | null;
  ai_providers?: { name: string } | null;
};

export type AIResult = {
  id: string;
  job_id: string;
  content: string;
  status: string;
  created_at: string;
};

export type AIReviewResult = {
  id: string;
  job_id: string;
  feedback: string;
  rating: number;
  created_at: string;
};