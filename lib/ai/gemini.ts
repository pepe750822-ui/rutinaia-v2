import { apiFetch } from '../api/client';
import type {
  CoachContext,
  CoachMessage,
  CoachResponse,
  ScanFoodRequest,
  ScanResult,
} from '../../types/api';

const COACH_PATH = '/api/coach';
const SCAN_PATH = '/api/scan-food';

// ---------------------------------------------------------------------------
// MOCK LOCAL (cuando la API de Vercel no está configurada)
// ---------------------------------------------------------------------------

function mockCoachReply(content: string): CoachResponse {
  const text = content.toLowerCase();

  if (text.includes('rutina') || text.includes('modificar')) {
    return {
      reply:
        'Claro, para ajustar tu rutina necesito saber: ¿estás estancado en algún ejercicio o es por tiempo? ' +
        'Si es por tiempo, podemos cambiar a una división Upper/Lower de 4 días sin perder estímulo. ' +
        'Si es por estancamiento, aplica doble progresión: sube 1-2 kg cuando completes todas las series en el rango superior de repeticiones.',
      suggestions: ['Cambiar a Upper/Lower', 'Reprogramar volumen semanal'],
    };
  }

  if (text.includes('técnica') || text.includes('forma') || text.includes('postura')) {
    return {
      reply:
        'Regla de oro para la técnica: control excéntrico (2-3 segundos bajando), sin balanceo ni rebotes. ' +
        'Si la pierdes en las últimas repeticiones, estás cerca del fallo con mala técnica: baja el peso un ~10% y entrena a 1-2 RIR (repeticiones en reserva).',
      suggestions: ['¿Cómo progresar peso?', 'RIR vs fallo'],
    };
  }

  if (text.includes('proteína') || text.includes('nutri') || text.includes('comida')) {
    return {
      reply:
        'Bases científicas de nutrición: consume 1.6–2.2 g de proteína por kg de peso corporal al día, ' +
        'distribuidas en 3-5 comidas. Si buscas volumen, superávit de +200 a +300 kcal diarias y progresión en el gimnasio.',
      suggestions: ['Calcula mis macros', 'Ideas de comidas altas en proteína'],
    };
  }

  if (text.includes('motiv') || text.includes('ánimo')) {
    return {
      reply:
        'Recuerda por qué empezaste. La consistencia vence a la motivación: ' +
        'los resultados vienen de repetir lo simple semana tras semana. Hoy es un día más para sumar, no para ser perfecto.',
      suggestions: ['Recordatorio de hábitos', '¿Qué hago si fallo un día?'],
    };
  }

  return {
    reply:
      'Mi prioridad es que entrenes con ciencia: manejo tu historial, tus métricas y tu objetivo. ' +
      'Cuéntame qué te preocupa hoy (rutina, técnica, nutrición o progreso) y te doy recomendaciones específicas y accionables.',
    suggestions: [
      'Modificar mi rutina',
      'Consejos para mejorar técnica',
      'Dudas sobre nutrición',
      'Motivación',
    ],
  };
}

function mockScanFood(_req: ScanFoodRequest): ScanResult {
  return {
    name: 'Pollo a la plancha con arroz',
    confidence: 0.86,
    estimatedQuantity: '150 g de pollo + 200 g de arroz',
    macros: { protein: 45, carbs: 52, fat: 9, calories: 460 },
    rawAnalysis:
      'Fuente proteica magra (pollo) con carbohidrato complejo (arroz). Estimación orientativa; ajusta cantidades.',
  };
}

// ---------------------------------------------------------------------------
// API pública
// ---------------------------------------------------------------------------

export async function sendCoachMessage(
  messages: CoachMessage[],
  context?: CoachContext,
): Promise<CoachResponse> {
  const { data, error } = await apiFetch<CoachResponse>(COACH_PATH, {
    method: 'POST',
    body: { messages, context },
  });
  if (error || !data) {
    return mockCoachReply(messages[messages.length - 1]?.content ?? 'hola');
  }
  return data;
}

export async function scanFoodImage(req: ScanFoodRequest): Promise<ScanResult> {
  const { data, error } = await apiFetch<ScanResult>(SCAN_PATH, {
    method: 'POST',
    body: req,
    timeoutMs: 45000,
  });
  if (error || !data) {
    return mockScanFood(req);
  }
  return data;
}