const agents = [
  ["OAI-SearchBot", /\bOAI-SearchBot\b/i], ["GPTBot", /\bGPTBot\b/i], ["ChatGPT-User", /\bChatGPT-User\b/i],
  ["ClaudeBot", /\b(?:ClaudeBot|Claude-SearchBot|Claude-User|anthropic-ai)\b/i], ["PerplexityBot", /\b(?:PerplexityBot|Perplexity-User)\b/i],
  ["Google-Extended", /\bGoogle-Extended\b/i], ["CCBot", /\bCCBot\b/i], ["Applebot-Extended", /\bApplebot-Extended\b/i],
  ["Bytespider", /\bBytespider\b/i],
];
/** @param {string} ua @param {string} referrer */
export function classifyTraffic(ua, referrer) {
  const bot = agents.find(([, pattern]) => pattern instanceof RegExp && pattern.test(ua));
  if (bot) return { kind: "bot", source: String(bot[0]) };
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    const domains = ["chatgpt.com", "perplexity.ai", "claude.ai", "gemini.google.com"];
    const source = domains.find(domain => host === domain || host.endsWith("." + domain));
    return source ? {kind:"referral",source} : null;
  } catch { return null; }
}
