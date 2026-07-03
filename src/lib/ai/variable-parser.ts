/**
 * Parses a prompt template string and replaces variables inside {{}} with actual values.
 */
export class VariableParser {
  static parse(template: string, variables: Record<string, string>): string {
    let parsed = template;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{\\s*${key}\\s*\\}\\}`, 'g');
      parsed = parsed.replace(regex, value);
    }

    // Check for remaining unparsed variables
    const remainingMatches = parsed.match(/\{\{([^}]+)\}\}/g);
    if (remainingMatches && remainingMatches.length > 0) {
      console.warn(`[VariableParser] Unresolved variables remaining in prompt: ${remainingMatches.join(', ')}`);
    }

    return parsed;
  }

  static extractVariables(template: string): string[] {
    const matches = template.match(/\{\{([^}]+)\}\}/g) || [];
    return Array.from(new Set(matches.map(m => m.replace(/[{}]/g, '').trim())));
  }
}
