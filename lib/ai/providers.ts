/* eslint-disable @typescript-eslint/no-explicit-any */
import { customProvider } from "ai";
import { gateway } from "@ai-sdk/gateway";
import { google } from "@ai-sdk/google";
import { chatModels, DEVELOPMENT_CHAT_MODEL } from "./models";

const NODE_ENV = process.env.NODE_ENV!;

export const isProduction = NODE_ENV === "production";

// Helper to extract model name from full ID (e.g., "google/gemini-1.5-flash" -> "gemini-1.5-flash")
const getModelName = (fullModelId: string): string => {
  const parts = fullModelId.split('/');
  return parts.length > 1 ? parts[1] : fullModelId;
};

const createLanguageModels = (isProduction: boolean) => {
  const models: Record<string, any> = {};
  
  // Production: Use gateway for all configured models
  if (isProduction) {
    chatModels.forEach((model) => {
      models[model.id] = gateway.languageModel(model.id);
    });
  } else {
    // Development: Use direct providers (faster, no gateway overhead)
    chatModels.forEach((model) => {
      const [provider, modelName] = model.id.split('/');
      
      switch (provider) {
        case 'google':
          models[model.id] = google(modelName);
          break;
        case 'anthropic':
          // Add if you have @ai-sdk/anthropic installed
          // models[model.id] = anthropic(modelName);
          models[model.id] = gateway.languageModel(model.id);
          break;
        case 'openai':
          // Add if you have @ai-sdk/openai installed
          // models[model.id] = openai(modelName);
          models[model.id] = gateway.languageModel(model.id);
          break;
        default:
          // Fallback to gateway for unknown providers
          models[model.id] = gateway.languageModel(model.id);
      }
    });
  }

  // Development chat model (direct access, no gateway)
  models[DEVELOPMENT_CHAT_MODEL] = google(DEVELOPMENT_CHAT_MODEL);

  // Title generation model
  models["title-model"] = isProduction
    ? gateway.languageModel("google/gemini-2.0-flash-exp")
    : google("gemini-2.0-flash-exp");

  return models;
};

export const myProvider = customProvider({
  languageModels: createLanguageModels(isProduction),
});

// Export helper for getting model by ID
export const getModel = (modelId: string) => {
  return myProvider.languageModel(modelId);
};