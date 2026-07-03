import { SupabaseClient } from "@supabase/supabase-js";
import { AIProviderConfig } from "./types";

/**
 * Service to manage and fetch provider configurations from the database.
 */
export class ProviderRegistry {
  constructor(private supabase: SupabaseClient) {}

  async getDefaultProvider(): Promise<AIProviderConfig> {
    const { data, error } = await this.supabase
      .from("ai_providers")
      .select("*")
      .eq("status", "Active")
      .limit(1)
      .single();

    if (error || !data) {
      throw new Error("No active AI provider configured in the system.");
    }

    return data as AIProviderConfig;
  }

  async getProviderByCode(code: string): Promise<AIProviderConfig> {
    const { data, error } = await this.supabase
      .from("ai_providers")
      .select("*")
      .eq("code", code)
      .eq("status", "Active")
      .single();

    if (error || !data) {
      throw new Error(`AI provider with code ${code} not found or inactive.`);
    }

    return data as AIProviderConfig;
  }
}
