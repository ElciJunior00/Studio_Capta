
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { AspectRatio, CameraMovement, LensType, LightingStyle } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Refina o prompt bruto usando Gemini 3 Pro para maximizar a qualidade no Veo 3.1
 */
export async function refineCinematicPrompt(
  prompt: string, 
  camera: CameraMovement, 
  lens: LensType,
  lighting: LightingStyle = 'NATURAL'
) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Transforme este prompt em uma instrução de direção cinematográfica de elite para Helena, uma mulher brasileira de 40 anos que personifica força e dignidade. 
    Contexto: "${prompt}"
    Câmera: ${camera}
    Lente: ${lens}
    Estilo de Iluminação: ${lighting}
    Retorne apenas o prompt em inglês, otimizado para vídeo generativo de alta fidelidade (Veo 3.1). Foque na consistência da personagem e na profundidade de campo rasa.`,
    config: {
      temperature: 0.7,
    }
  });
  return response.text || prompt;
}

/**
 * Analisa um roteiro bruto e sugere takes cinematográficos para a campanha usando Gemini 3 Pro
 */
export async function analyzeScript(text: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Analise este roteiro para uma campanha institucional da Helena (OSC):
    "${text}"
    Sugira uma série de takes cinematográficos detalhados e otimizados para o Veo 3.1.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          directorNotes: {
            type: Type.STRING,
            description: 'Notas gerais de direção e tom da campanha.',
          },
          suggestedTakes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                cameraMovement: { type: Type.STRING, description: 'Ex: STATIC, DOLLY_IN, TILT_UP, etc.' },
                lighting: { type: Type.STRING, description: 'Ex: GOLDEN_HOUR, HIGH_KEY, etc.' },
                description: { type: Type.STRING },
                visualPrompt: { type: Type.STRING, description: 'Prompt otimizado para geração de vídeo.' }
              },
              required: ['title', 'cameraMovement', 'description', 'visualPrompt']
            },
          },
        },
        required: ['directorNotes', 'suggestedTakes'],
      },
    },
  });

  try {
    return JSON.parse(response.text?.trim() || '{}');
  } catch (e) {
    console.error("Error parsing AI response for script analysis:", e);
    return { 
      directorNotes: "Erro na análise do roteiro pelo Diretor IA.", 
      suggestedTakes: [] 
    };
  }
}

/**
 * Gera a voz da Helena via TTS
 */
export async function generateHelenaVoice(text: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Diga com tom profissional, acolhedor e cinematográfico: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore tem um tom maduro e firme
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio;
}

export async function startVideoGeneration(
  prompt: string, 
  aspectRatio: AspectRatio = '16:9', 
  isMaster: boolean = false,
  movement: CameraMovement = 'STATIC',
  lens: LensType = '35MM_PRIME',
  lighting: LightingStyle = 'NATURAL'
) {
  const ai = getAI();
  
  // Refinamento automático antes da geração
  const enhancedPrompt = await refineCinematicPrompt(prompt, movement, lens, lighting);
  
  const cinemaPrompt = isMaster 
    ? `VIDEO_HELENA_CINEMA_MASTER: ${enhancedPrompt}. 1080p, 24fps, high dynamic range, masterpiece composition, professional color grading.`
    : `DRAFT_HELENA_PREVIEW: ${enhancedPrompt}. 720p.`;

  try {
    const operation = await ai.models.generateVideos({
      model: isMaster ? 'veo-3.1-generate-preview' : 'veo-3.1-fast-generate-preview',
      prompt: cinemaPrompt,
      config: {
        numberOfVideos: 1,
        resolution: isMaster ? '1080p' : '720p',
        aspectRatio: aspectRatio
      }
    });
    return operation;
  } catch (error: any) {
    console.error("Video Generation Error:", error);
    throw error;
  }
}

export async function pollVideoOperation(operation: any) {
  const ai = getAI();
  try {
    const updatedOperation = await ai.operations.getVideosOperation({ operation });
    return updatedOperation;
  } catch (error) {
    console.error("Error polling video operation:", error);
    throw error;
  }
}

export async function fetchVideoUrl(uri: string): Promise<string> {
  const response = await fetch(`${uri}&key=${process.env.API_KEY}`);
  if (!response.ok) throw new Error("Failed to download cinematic video asset");
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

// Funções de utilidade para processamento de áudio PCM
export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function createAudioBlob(base64Data: string): Promise<string> {
  const bytes = decodeBase64(base64Data);
  const blob = new Blob([bytes], { type: 'audio/pcm' });
  return URL.createObjectURL(blob);
}
