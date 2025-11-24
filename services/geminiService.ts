import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, HistoryItem } from "../types";

// Helper to get client
const getClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    itemAnalysis: {
      type: Type.STRING,
      description: "A detailed analysis of the uploaded item's color, fabric, cut, and vibe.",
    },
    outfits: {
      type: Type.ARRAY,
      description: "A list of exactly 3 outfit suggestions.",
      items: {
        type: Type.OBJECT,
        properties: {
          style: {
            type: Type.STRING,
            description: "The category of the outfit (Casual, Business, or Night Out).",
          },
          title: {
            type: Type.STRING,
            description: "A chic, editorial title for the outfit.",
          },
          description: {
            type: Type.STRING,
            description: "A rich description of the complete look, mentioning specific complementary pieces.",
          },
          reasoning: {
            type: Type.STRING,
            description: "Why this works based on color theory and fashion rules.",
          },
          visualPrompt: {
            type: Type.STRING,
            description: "A precise, descriptive prompt to generate a high-quality flat-lay photograph of this complete outfit, including the user's item.",
          },
        },
        required: ["style", "title", "description", "reasoning", "visualPrompt"],
      },
    },
  },
  required: ["itemAnalysis", "outfits"],
};

export const analyzeUserStyleImages = async (base64Images: string[]): Promise<string> => {
  const client = getClient();
  
  if (base64Images.length === 0) return "";

  const prompt = `
    You are an expert fashion analyst. 
    I am providing ${base64Images.length} images that represent my personal style (my wardrobe, outfits I like, or my aesthetic).
    
    Your task:
    Analyze these images collectively to build a "Style Persona" for me.
    Identify patterns in:
    - Color palettes I prefer
    - Silhouettes and fits (baggy, fitted, tailored, etc.)
    - Key aesthetics (Minimalist, Bohemian, Streetwear, Classic, Avant-Garde, etc.)
    - Vibe and energy
    
    Output a concise but descriptive paragraph (approx 100-150 words) summarizing my style. 
    This text will be used as a "System Instruction" or context for future styling recommendations, so make it definitive.
    Do not use markdown formatting like bolding, just plain text.
  `;

  const parts = [
    { text: prompt },
    ...base64Images.map(img => ({ inlineData: { mimeType: "image/jpeg", data: img } }))
  ];

  try {
    // Using flash for fast multi-modal analysis
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts }
    });

    return response.text || "Could not analyze style.";
  } catch (error) {
    console.error("Style analysis failed:", error);
    throw error;
  }
};

export const analyzeStyleFromHistory = async (historyItems: HistoryItem[]): Promise<string> => {
  const client = getClient();
  
  if (historyItems.length === 0) return "";

  // RAG approach: Feeding past analysis descriptions as context
  const historyText = historyItems.map(item => `
    Item Analysis: ${item.analysis.itemAnalysis}
    Preferred Outfits: ${item.analysis.outfits.map(o => o.title + ": " + o.description).join('; ')}
  `).join('\n\n');

  const prompt = `
    You are a personal stylist. The user has selected the following past outfit recommendations as examples of what they like.
    
    PAST RECOMMENDATIONS:
    ${historyText}
    
    TASK:
    Synthesize these preferences into a cohesive "Style Profile" that describes their taste.
    Focus on common themes in colors, formality, fit, and specific items they seem to gravitate towards.
    Keep it to one concise, actionable paragraph that can be used to guide future styling.
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3-pro-preview", // Using Pro for better reasoning over text history
      contents: { parts: [{ text: prompt }] }
    });

    return response.text || "Could not synthesize style from history.";
  } catch (error) {
    console.error("History analysis failed:", error);
    throw error;
  }
};

export const analyzeClothingItem = async (base64Image: string, userStyleProfile?: string): Promise<AnalysisResult> => {
  const client = getClient();

  // Incorporate the Style Profile as "RAG" context if it exists
  const contextInstruction = userStyleProfile 
    ? `\nIMPORTANT CONTEXT - USER STYLE PROFILE:\nThe user has a specific style preference: "${userStyleProfile}".\nYou MUST tailor your recommendations to fit this persona. If the uploaded item clashes with their style, explain how to style it to make it work for them, or suggest a look that bridges the gap.`
    : "";

  const prompt = `
    You are the Editor-in-Chief and Lead Stylist at Vogue.ai.
    I have uploaded a photo of a clothing item I want to wear.
    ${contextInstruction}
    
    Your task:
    1. Deeply analyze the item (color palette, texture, formality, style).
    2. Create 3 distinct outfit options featuring this item:
       - Casual (Daytime/Weekend)
       - Business (Work/Professional)
       - Night Out (Dinner/Party)
    
    For each outfit, provide a sophisticated fashion rationale and a detailed visual description for a flat-lay photography setup.
    Use your extensive knowledge of fashion history, color theory (complementary, analogous, triadic), and current trends.
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
        // Enforce Thinking Mode for high-quality reasoning
        thinkingConfig: {
            thinkingBudget: 32768
        }
        // Do NOT set maxOutputTokens when using thinkingBudget as per guidelines
      },
    });

    if (!response.text) throw new Error("No response text received");
    return JSON.parse(response.text) as AnalysisResult;

  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const generateOutfitVisualization = async (prompt: string): Promise<string> => {
  const client = getClient();
  
  // Refine prompt for flat-lay specifically
  const finalPrompt = `Professional fashion photography, flat lay style on a clean neutral background. High resolution, soft lighting. ${prompt}`;

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: { parts: [{ text: finalPrompt }] },
      config: {
        imageConfig: {
             aspectRatio: "3:4" 
        }
      }
    });

    // Extract image from response
    // Nano banana returns image in parts
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image data found in generation response");

  } catch (error) {
    console.error("Image generation failed:", error);
    // Return a placeholder if generation fails to avoid breaking the UI
    return "https://picsum.photos/600/800?grayscale&blur=2"; 
  }
};

export const generateTryOnImage = async (
  userImageBase64: string,
  itemImageBase64: string,
  outfitDescription: string
): Promise<string> => {
  const client = getClient();

  // Create a robust prompt for the model to combine the user, the item, and the style
  const prompt = `
    Generate a high-fashion, photorealistic image of the person provided in the first image, wearing the outfit described below.
    
    CRITICAL INSTRUCTIONS:
    1. The person in the output image MUST closely resemble the person in the first input image (facial features, hair, body type).
    2. The person MUST be wearing the clothing item shown in the second input image. 
    3. The rest of the outfit should match this description: ${outfitDescription}
    4. Style: Editorial fashion photography, full body shot, neutral studio background.
    5. Lighting: Professional, soft studio lighting.
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: userImageBase64 } }, // User's photo
          { inlineData: { mimeType: "image/jpeg", data: itemImageBase64 } }, // Clothing item
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data found in try-on response");

  } catch (error) {
    console.error("Try-on generation failed:", error);
    throw error;
  }
};

export const chatWithStylist = async (
  history: { role: 'user' | 'model', text: string }[],
  newMessage: string,
  context?: string,
  userStyleProfile?: string
) => {
    const client = getClient();
    
    // Hydrating chat history for the SDK
    const historyForSdk = history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
    }));

    // Construct system instructions with all available context
    let systemInstruction = `You are a helpful, chic, and knowledgeable fashion assistant on Vogue.ai. Tone: Sophisticated, encouraging, and precise.`;
    
    if (userStyleProfile) {
        systemInstruction += `\n\nUSER STYLE PROFILE (Preferences): ${userStyleProfile}\nConsider this profile when answering.`;
    }
    
    if (context) {
        systemInstruction += `\n\nCURRENT OUTFIT ANALYSIS CONTEXT: ${context}`;
    }

    const activeChat = client.chats.create({
        model: "gemini-3-pro-preview",
        history: historyForSdk,
        config: {
            systemInstruction: systemInstruction
        }
    });

    const result = await activeChat.sendMessage({ message: newMessage });
    return result.text;
};