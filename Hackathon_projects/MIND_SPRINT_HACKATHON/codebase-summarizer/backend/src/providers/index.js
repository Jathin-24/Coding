const GeminiProvider = require('./gemini');
const ClaudeProvider = require('./claude');
const OpenAIProvider = require('./openai');

/**
 * Factory to create AI providers
 * Makes switching between providers easy
 */
class ProviderFactory {
  static createProvider(providerName, apiKey) {
    switch (providerName.toLowerCase()) {
      case 'gemini':
        return new GeminiProvider(apiKey);
      case 'claude':
        return new ClaudeProvider(apiKey);
      case 'openai':
        return new OpenAIProvider(apiKey);
      default:
        throw new Error(`Unknown provider: ${providerName}`);
    }
  }
}

module.exports = ProviderFactory;