import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { ScanResult } from '../types/api';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

interface BodyPayload {
  imageBase64?: string;
  mimeType?: string;
}

const PROMPT = `Analiza la foto de comida y responde SOLO JSON válido con este esquema exacto:
{
  "name": "Nombre del plato o alimento",
  "confidence": 0.0-1.0,
  "estimatedQuantity": "Cantidad estimada por porción",
  "macros": { "protein": 0, "carbs": 0, "fat": 0, "calories": 0 },
  "rawAnalysis": "Breve descripción de cómo se estimó"
}
Los macros deben estar POR PORCIÓN. No agregues texto fuera del JSON.`;

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ message: 'Method not allowed' });
    return;
  }

  const { imageBase64, mimeType } = (req.body ?? {}) as BodyPayload;
  if (!imageBase64) {
    res.status(400).json({ message: 'imageBase64 es requerido' });
    return;
  }
  const mime = mimeType ?? 'image/jpeg';
  const inlineData = { mimeType: mime, data: imageBase64.replace(/^data:.*;base64,/i, '') };

  if (!GEMINI_API_KEY) {
    res.status(200).json(mockResult());
    return;
  }

  try {
    const result = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: PROMPT }, { inlineData }],
            },
          ],
          generationConfig: { temperature: 0.2, maxOutputTokens: 600 },
        }),
      },
    );

    if (!result.ok) {
      const body = (await result.json()) as { error?: { message?: string } };
      res.status(502).json({ message: body.error?.message ?? 'Gemini API error' });
      return;
    }

    const data = (await result.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const jsonStart = raw.indexOf('{');
    const jsonEnd = raw.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) {
      res.status(422).json({ message: 'No se pudo interpretar la respuesta de la IA' });
      return;
    }
    const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1)) as ScanResult;
    res.status(200).json(parsed);
  } catch (error) {
    res.status(500).json({ message: error instanceof Error ? error.message : 'Error interno' });
  }
}

function mockResult(): ScanResult {
  return {
    name: 'Plato mixto (proteína + carbohidrato + verdura)',
    confidence: 0.8,
    estimatedQuantity: '1 porción',
    macros: { protein: 35, carbs: 60, fat: 15, calories: 520 },
    rawAnalysis:
      'Estimar del plato: fuente proteica de ~35 g, carbohidrato complejo y grasas moderadas.',
  };
}