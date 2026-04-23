import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface Ingredient {
  name: string;
  category: string;
}

export interface Recipe {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prepTime: string;
  calories: number;
  ingredients: { name: string; amount: string; category: string; isMissing?: boolean }[];
  steps: string[];
  dietaryTags: string[];
  description: string;
}

export async function analyzeFridgeImage(base64Image: string): Promise<Ingredient[]> {
  const model = "gemini-3-flash-preview";
  const prompt = "Analyze this photo of a fridge and list all visible food ingredients. Be specific. Return a JSON array of objects with 'name' and 'category'.";

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            category: { type: Type.STRING }
          },
          required: ["name", "category"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse ingredients", e);
    return [];
  }
}

export async function generateRecipes(ingredients: string[], dietaryRestrictions: string[]): Promise<Recipe[]> {
  const model = "gemini-3-flash-preview";
  const prompt = `Based on these ingredients available in the fridge: ${ingredients.join(", ")}. 
  Suggest 5 creative recipes. 
  Consider these dietary restrictions/preferences: ${dietaryRestrictions.join(", ")}.
  Identify if any essential ingredients for a recipe are missing from the provided list.
  Return a JSON array of recipe objects.`;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
            prepTime: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            description: { type: Type.STRING },
            ingredients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  amount: { type: Type.STRING },
                  category: { type: Type.STRING },
                  isMissing: { type: Type.BOOLEAN }
                },
                required: ["name", "amount", "isMissing"]
              }
            },
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            dietaryTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["id", "title", "difficulty", "prepTime", "calories", "ingredients", "steps", "dietaryTags", "description"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || "[]");
  } catch (e) {
    console.error("Failed to parse recipes", e);
    return [];
  }
}
