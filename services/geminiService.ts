
import { GoogleGenAI } from "@google/genai";

// Helper to extract MIME type and base64 data
const getBase64Details = (base64String: string) => {
  const matches = base64String.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error("Invalid image data format");
  }
  return {
    mimeType: matches[1],
    data: matches[2]
  };
};

export const generateHairstyle = async (
  userImageBase64: string,
  hairImageBase64: string
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // Correctly parse MIME types from the data URLs
    const userImg = getBase64Details(userImageBase64);
    const hairImg = getBase64Details(hairImageBase64);

    // Model: "Nano Banana Pro" maps to 'gemini-3-pro-image-preview'
    const model = 'gemini-3-pro-image-preview';

    const prompt = `
      Act as a professional hair stylist and photo editor.
      I have provided two images.
      1. The first image is the 'User'.
      2. The second image is the 'Reference Hairstyle'.

      Your task:
      - Apply the 'Reference Hairstyle' to the 'User' image.
      - Maintain the user's original facial features, skin tone, and head shape.
      - Replace the background with a clean, solid WHITE background.
      - Ensure the lighting on the new hair matches the user's face.
      - The result should be a single high-quality portrait.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: userImg.mimeType,
              data: userImg.data
            }
          },
          {
            inlineData: {
              mimeType: hairImg.mimeType,
              data: hairImg.data
            }
          }
        ]
      },
      config: {
        imageConfig: {
          imageSize: '1K', // High quality
          aspectRatio: '1:1' // Square aspect ratio for single portrait
        }
      }
    });

    // Parse response for image
    let resultImage = null;
    if (response.candidates && response.candidates[0].content.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          resultImage = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!resultImage) {
      throw new Error("이미지를 생성하지 못했습니다. 다시 시도해주세요.");
    }

    return resultImage;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
