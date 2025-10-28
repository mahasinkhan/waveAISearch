import "dotenv/config";
import { z } from "zod";
import { generateText, stepCountIs } from "ai";
import { google } from "@ai-sdk/google";

// ✅ CORRECT: Remove "models/" prefix
const model = google("gemini-2.0-flash-exp");

const tools = {
  getWeather: {
    description: "show the weather in a given city to the user",
    inputSchema: z.object({
      city: z.string(),
    }),
    execute: async ({ city }) => {
      return `The weather in ${city} is sunny and 25°C.`;
    },
  },
};

async function askWeather(prompt) {
  const result = await generateText({
    model,
    system: "You are a helpful assistant that uses tools when needed.",
    prompt: prompt,
    tools: tools,
    stopWhen: stepCountIs(3),
  });
  
  console.log(result.steps, "results");
  return result.text;
}

const response = await askWeather("What's the weather in New York?");
console.log(response);