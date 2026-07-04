export interface AIProvider {
  id: string;
  provider_code: string;
  provider_name: string;
  is_active: boolean;
  created_at: string;
}

export interface AIPrompt {
  id: string;
  prompt_code: string;
  prompt_name: string;
  prompt_template: string;
  is_active: boolean;
  created_at: string;
}

export interface AIJob {
  id: string;
  job_type: string;
  reference_id: string;
  status: string;
  requested_by: string;
  started_at: string;
  completed_at: string;
  created_at: string;
}

export interface AIGeneratedResult {
  id: string;
  job_id: string;
  result_type: string;
  reference_id: string;
  generated_content: string;
  edited_content: string;
  approved_by: string;
  approved_at: string;
  created_at: string;
}

export interface AIReviewResult {
  id: string;
  answer_id: string;
  ai_score: number;
  ai_feedback: string;
  created_at: string;
}
