import { SupabaseClient } from "@supabase/supabase-js";
import { GenerateOptions } from "./types";
import { ProviderRegistry } from "./provider-registry";
import { PromptService } from "./prompt-service";
import { JobService } from "./job-service";
import { ProviderFactory } from "./provider-factory";

/**
 * Main AI Engine Facade.
 * All modules (MyExam, Gradebook, etc.) should use this service to interact with AI.
 */
export class AIService {
  private providerRegistry: ProviderRegistry;
  private promptService: PromptService;
  private jobService: JobService;

  constructor(private supabase: SupabaseClient) {
    this.providerRegistry = new ProviderRegistry(supabase);
    this.promptService = new PromptService(supabase);
    this.jobService = new JobService(supabase);
  }

  /**
   * Generates AI content based on a pre-defined prompt code and variables.
   * Logs the job, executes via the appropriate provider, and saves the result.
   */
  async generate(options: GenerateOptions, userId?: string): Promise<string> {
    // 1. Get Provider Configuration
    const providerConfig = options.providerCode
      ? await this.providerRegistry.getProviderByCode(options.providerCode)
      : await this.providerRegistry.getDefaultProvider();

    // 2. Build the exact prompt string
    const { promptId, content: parsedPrompt } = await this.promptService.buildPrompt(
      options.promptCode,
      options.variables
    );

    // 3. Create the Job tracking record
    const jobId = await this.jobService.createJob({
      prompt_id: promptId,
      provider_id: providerConfig.id,
      status: 'Running',
      started_at: new Date().toISOString(),
      created_by: userId
    });

    try {
      // 4. Instantiate Adapter and Execute
      const adapter = ProviderFactory.getAdapter(providerConfig.code);
      const result = await adapter.generate(parsedPrompt, providerConfig);

      // 5. Update Job Success
      await this.jobService.updateJob(jobId, {
        status: 'Completed',
        completed_at: new Date().toISOString(),
        tokens_used: result.tokensUsed
      });

      // 6. Save Result (to review or final table)
      await this.jobService.saveResult(jobId, result.content, !!options.requireReview);

      return result.content;
    } catch (error: unknown) {
      // 7. Update Job Failure
      await this.jobService.updateJob(jobId, {
        status: 'Failed',
        completed_at: new Date().toISOString(),
        error_message: (error as Error).message || 'Unknown execution error'
      });
      throw error;
    }
  }
}
