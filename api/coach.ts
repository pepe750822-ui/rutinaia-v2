import type { VercelRequest, VercelResponse } from '@vercel/node';
import type { CoachMessage, CoachResponse } from '../types/api';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

const SYSTEM_PROMPT = `Eres "Coach RutinaIA", un entrenador personal experto en ciencia del ejercicio y nutrición deportiva (Built With Science).
Reglas:
- Responde SIEMPRE en español, claro y conciso.
- Base tus recomendaciones en literatura científica (progresión, RIR/RPE, sobrecarga progresiva, volumen semanal, 1.6-2.2g/kg de proteína).
- Cuando el usuario lo pida, ofrece listas o pasos accionables.
- Si falta contexto (objetivo, nivel, días por semana), pídelo de forma breve.
Nunca inventes dosis médicas ni remplaces a un profesional de salud.`;

interface BodyPayload {
  messages?: CoachMessage[];
  context?: {
    goal?: string;
    level?: string;
    daysPerWeek?: number;
    recentWorkouts?: string[];
    bodyWeightKg?: number;
  };
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ message: 'Method not allowed' });
    return;
  }

  const { messages, context } = (req.body ?? {}) as BodyPayload;
  if (!Array.isArray(messages) || messages.length === 0) {
    res.status(400).json({ message: 'messages es requerido' });
    return;
  }

  const history = messages
    .map((m) => `${m.role === 'user' ? 'Usuario' : 'Coach'}: ${m.content}`)
    .join('\n');

  const contextBlock = context
    ? `\n\nContexto del usuario:\n${JSON.stringify(context)}`
    : '';

  if (!GEMINI_API_KEY) {
    res
      .status(200)
      .json(respondWithContext(messages[messages.length - 1]?.content ?? '', context));
    return;
  }

  try {
    const result = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [
            {
              role: 'user',
              parts: [{ text: `${history}${contextBlock}` }],
            },
          ],
          generationConfig: { temperature: 0.7, maxOutputTokens: 800 },
        }),
      },
    );

    const data = (await result.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    };

    if (!result.ok) {
      res.status(502).json({ message: data.error?.message ?? 'Gemini API error' });
      return;
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? '';
    const payload: CoachResponse = {
      reply,
      suggestions: defaultSuggestions(),
    };
    res.status(200).json(payload);
  } catch (error) {
    res
      .status(500)
      .json({ message: error instanceof Error ? error.message : 'Error interno' });
  }
}

function respondWithContext(content: string, _context?: BodyPayload['context']): CoachResponse {
  const text = content.toLowerCase();
  if (text.includes('rutina') || text.includes('modificar')) {
    return {
      reply:
        'Para ajustar tu rutina dime: ¿estás estancado en algún ejercicio o te falta tiempo? ' +
        'Si es estancamiento, aplica doble progresión: sube peso cuando completes todas las series.',
      suggestions: ['Cambiar a Upper/Lower', 'Reprogramar volumen'],
    };
  }
  return {
    reply:
      'Claro, cuéntame qué te preocupa: rutina, técnica, nutrición o motivación. ' +
      'Te doy una recomendación específica y accionable.',
    suggestions: defaultSuggestions(),
  };
}

function defaultSuggestions(): string[] {
  return [
    'Modificar mi rutina',
    'Consejos para mejorar técnica',
    'Dudas sobre nutrición',
    'Motivación',
  ];
}