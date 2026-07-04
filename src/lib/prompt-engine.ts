export interface PromptDefinition {
  id: string;
  version: string;
  template: string;
}

export class PromptEngine {
  private prompts: Map<string, Map<string, PromptDefinition>> = new Map();

  /**
   * Registers a prompt with the engine.
   */
  register(prompt: PromptDefinition): void {
    if (!this.prompts.has(prompt.id)) {
      this.prompts.set(prompt.id, new Map());
    }
    this.prompts.get(prompt.id)!.set(prompt.version, prompt);
  }

  /**
   * Retrieves a specific version of a prompt.
   */
  getPrompt(id: string, version: string): PromptDefinition | undefined {
    return this.prompts.get(id)?.get(version);
  }

  /**
   * Retrieves all versions for a given prompt ID.
   */
  getPromptVersions(id: string): PromptDefinition[] {
    const versions = this.prompts.get(id);
    if (!versions) return [];
    return Array.from(versions.values());
  }

  /**
   * Extracts variables from a prompt template in the format {{ variableName }}.
   */
  extractVariables(template: string): string[] {
    const regex = /{{\s*([^}]+?)\s*}}/g;
    const matches: string[] = [];
    let match;
    while ((match = regex.exec(template)) !== null) {
      matches.push(match[1].trim());
    }
    return Array.from(new Set(matches));
  }

  /**
   * Validates if the provided variables satisfy the template's required variables.
   */
  validate(template: string, variables: Record<string, unknown> = {}): { isValid: boolean; missingVariables: string[] } {
    const requiredVariables = this.extractVariables(template);
    const missingVariables = requiredVariables.filter(v => variables[v] === undefined || variables[v] === null);

    return {
      isValid: missingVariables.length === 0,
      missingVariables,
    };
  }

  /**
   * Renders a prompt by ID and version using the provided variables.
   */
  render(id: string, version: string, variables: Record<string, unknown> = {}): string {
    const prompt = this.getPrompt(id, version);
    if (!prompt) {
      throw new Error(`Prompt '${id}' v${version} not found.`);
    }

    const validation = this.validate(prompt.template, variables);
    if (!validation.isValid) {
      throw new Error(`Missing variables for prompt '${id}' v${version}: ${validation.missingVariables.join(', ')}`);
    }

    let rendered = prompt.template;
    for (const [key, value] of Object.entries(variables)) {
      // Escape the key to prevent regex injection
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`{{\\s*${escapedKey}\\s*}}`, 'g');
      rendered = rendered.replace(regex, String(value));
    }

    return rendered;
  }
}
