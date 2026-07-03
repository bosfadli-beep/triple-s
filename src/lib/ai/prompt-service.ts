import { SupabaseClient } from "@supabase/supabase-js";
import { AIPromptTemplate } from "./types";
import { VariableParser } from "./variable-parser";

/**
 * Service to manage and construct prompts from the database templates.
 */
export class PromptService {
  constructor(private supabase: SupabaseClient) {}

  async getTemplateByCode(code: string): Promise<AIPromptTemplate> {
    const { data, error } = await this.supabase
      .from("ai_prompts")
      .select("*")
      .eq("code", code)
      .eq("status", "Active")
      .single();

    if (error || !data) {
      throw new Error(`Active prompt template with code ${code} not found.`);
    }

    return data as AIPromptTemplate;
  }

  async buildPrompt(code: string, variables: Record<string, string>): Promise<{ promptId: string, content: string }> {
    const template = await this.getTemplateByCode(code);
    const parsedContent = VariableParser.parse(template.template, variables);

    return {
      promptId: template.id,
      content: parsedContent
    };
  }
}
