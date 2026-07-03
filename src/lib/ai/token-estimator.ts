/**
 * Utility to estimate token usage locally before sending to the API.
 * Uses a heuristic: 1 token ~= 4 chars in English.
 */
export class TokenEstimator {
  static estimate(text: string): number {
    if (!text) return 0;
    // Basic heuristic: 1 token is roughly 4 characters
    return Math.ceil(text.length / 4);
  }
}
