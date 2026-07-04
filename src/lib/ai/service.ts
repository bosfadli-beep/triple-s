import { SupabaseClient } from "@supabase/supabase-js";
import {
  AIProvider,
  AIPrompt,
  AIJob,
  AIGeneratedResult,
  AIReviewResult,
} from "./types";

export class AIService {
  constructor(private supabase: SupabaseClient) {}

  async getProviders(): Promise<AIProvider[]> {
    try {
      const { data, error } = await this.supabase
        .from("ai_providers")
        .select("*")
        .order("provider_name");

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching AI providers:", error);
      return [];
    }
  }

  async getActivePrompts(): Promise<AIPrompt[]> {
    try {
      const { data, error } = await this.supabase
        .from("ai_prompts")
        .select("*")
        .eq("is_active", true)
        .order("prompt_name");

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error fetching AI prompts:", error);
      return [];
    }
  }

  async getPromptByCode(code: string): Promise<AIPrompt | null> {
    try {
      const { data, error } = await this.supabase
        .from("ai_prompts")
        .select("*")
        .eq("prompt_code", code)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error(`Error fetching AI prompt with code ${code}:`, error);
      return null;
    }
  }

  async createJob(job: Omit<AIJob, "id" | "created_at">): Promise<AIJob | null> {
    try {
      const { data, error } = await this.supabase
        .from("ai_jobs")
        .insert(job)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error creating AI job:", error);
      return null;
    }
  }

  async getJob(id: string): Promise<AIJob | null> {
    try {
      const { data, error } = await this.supabase
        .from("ai_jobs")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error(`Error fetching AI job with id ${id}:`, error);
      return null;
    }
  }

  async updateJobStatus(
    id: string,
    status: string,
    completedAt?: string
  ): Promise<AIJob | null> {
    try {
      const updateData: Partial<AIJob> = { status };
      if (completedAt) updateData.completed_at = completedAt;

      const { data, error } = await this.supabase
        .from("ai_jobs")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error(`Error updating AI job status for id ${id}:`, error);
      return null;
    }
  }

  async createGeneratedResult(
    result: Omit<AIGeneratedResult, "id" | "created_at">
  ): Promise<AIGeneratedResult | null> {
    try {
      const { data, error } = await this.supabase
        .from("ai_generated_results")
        .insert(result)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error creating AI generated result:", error);
      return null;
    }
  }

  async getGeneratedResultsByReference(
    referenceId: string
  ): Promise<AIGeneratedResult[]> {
    try {
      const { data, error } = await this.supabase
        .from("ai_generated_results")
        .select("*")
        .eq("reference_id", referenceId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error(
        `Error fetching AI generated results for reference ${referenceId}:`,
        error
      );
      return [];
    }
  }

  async createReviewResult(
    result: Omit<AIReviewResult, "id" | "created_at">
  ): Promise<AIReviewResult | null> {
    try {
      const { data, error } = await this.supabase
        .from("ai_review_results")
        .insert(result)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error creating AI review result:", error);
      return null;
    }
  }

  async getReviewResultsByAnswer(answerId: string): Promise<AIReviewResult[]> {
    try {
      const { data, error } = await this.supabase
        .from("ai_review_results")
        .select("*")
        .eq("answer_id", answerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error(
        `Error fetching AI review results for answer ${answerId}:`,
        error
      );
      return [];
    }
  }
}
