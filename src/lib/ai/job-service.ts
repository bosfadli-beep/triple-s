import { SupabaseClient } from "@supabase/supabase-js";
import { AIJobRecord } from "./types";

/**
 * Service to track AI execution jobs, status, and tokens.
 */
export class JobService {
  constructor(private supabase: SupabaseClient) {}

  async createJob(data: Omit<AIJobRecord, 'id' | 'created_at'>): Promise<string> {
    const { data: result, error } = await this.supabase
      .from("ai_jobs")
      .insert([{
        prompt_id: data.prompt_id,
        provider_id: data.provider_id,
        status: data.status,
        started_at: data.started_at,
        created_by: data.created_by
      }])
      .select('id')
      .single();

    if (error || !result) {
      throw new Error(`Failed to create AI job: ${error?.message}`);
    }

    return result.id;
  }

  async updateJob(jobId: string, updates: Partial<AIJobRecord>): Promise<void> {
    const { error } = await this.supabase
      .from("ai_jobs")
      .update(updates)
      .eq("id", jobId);

    if (error) {
      console.error(`Failed to update AI job ${jobId}:`, error.message);
    }
  }

  async saveResult(jobId: string, content: string, requireReview: boolean): Promise<void> {
    const table = requireReview ? "ai_review_results" : "ai_generated_results";

    const { error } = await this.supabase
      .from(table)
      .insert([{
        job_id: jobId,
        content: content,
        status: requireReview ? "Pending Review" : "Completed"
      }]);

    if (error) {
      console.error(`Failed to save AI result for job ${jobId} to ${table}:`, error.message);
    }
  }
}
