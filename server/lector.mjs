// Lee con Claude la foto o captura de la pantalla de estadísticas de un partido de EA SPORTS FC.
import Anthropic from '@anthropic-ai/sdk';

// Estadísticas que se piden, con la clave corta que guarda la liga.
export const STATS = [
  ['goles', 'Goles'],
  ['pos', 'Posesión (%)'],
  ['tiros', 'Tiros'],
  ['tap', 'Tiros a puerta'],
  ['xg', 'Goles esperados (xG)'],
  ['pases', 'Pases'],
  ['ppas', 'Precisión de pases (%)'],
  ['entr', 'Entradas'],
  ['inter', 'Intercepciones'],
  ['par', 'Paradas'],
  ['faltas', 'Faltas cometidas'],
  ['fdj', 'Fueras de juego'],
  ['cor', 'Saques de esquina (córners)'],
  ['ama', 'Tarjetas amarillas'],
  ['roj', 'Tarjetas rojas'],
];

const PAIR = {
  anyOf: [
    { type: 'null' },
    {
      type: 'object',
      additionalProperties: false,
      required: ['izq', 'der'],
      properties: { izq: { type: 'number' }, der: { type: 'number' } },
    },
  ],
};

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['es_pantalla', 'equipo_izq', 'equipo_der', 'stats', 'avisos'],
  properties: {
    es_pantalla: { type: 'boolean', description: 'true si la imagen es una pantalla de estadísticas de un partido de EA SPORTS FC' },
    equipo_izq: { type: 'string', description: 'Nombre o abreviatura del equipo de la columna izquierda, tal como aparece ("" si no se ve)' },
    equipo_der: { type: 'string', description: 'Nombre o abreviatura del equipo de la columna derecha, tal como aparece ("" si no se ve)' },
    stats: {
      type: 'object',
      additionalProperties: false,
      required: STATS.map(([k]) => k),
      properties: Object.fromEntries(STATS.map(([k, l]) => [k, { ...PAIR, description: l }])),
    },
    avisos: { type: 'string', description: 'Aviso breve en español si algún número no se lee con seguridad; "" si todo se lee bien' },
  },
};

const SYSTEM = `Lees fotos o capturas de la pantalla de estadísticas de un partido de EA SPORTS FC (normalmente EA SPORTS FC 27), en español o en inglés.
Devuelve cada número tal como aparece en la pantalla: el valor de la columna o el lado izquierdo en "izq" y el del derecho en "der".
Reglas:
- Si un dato no aparece en la imagen o no se puede leer, pon null. No calcules ni inventes valores.
- Porcentajes sin el símbolo % (por ejemplo 54). Los goles esperados (xG) con sus decimales (por ejemplo 1.8).
- "Goles" es el marcador del partido, que suele estar arriba junto a los nombres de los equipos.
- Si la imagen no es una pantalla de estadísticas de un partido de EA SPORTS FC, pon es_pantalla en false y todos los datos en null.
- La foto puede estar hecha con el móvil a la televisión: ten en cuenta reflejos, perspectiva y desenfoque, y avisa si dudas de algún número.`;

let client = null; // se crea al leer la primera foto; lee ANTHROPIC_API_KEY del entorno

export class ErrorLector extends Error {
  constructor(msg, status = 502) { super(msg); this.status = status; }
}

const num = (v, max) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? Math.round(v * 10) / 10 : null);

// Limpia lo que devuelve el modelo: solo claves conocidas y números razonables.
export function limpiar(d) {
  const out = { es_pantalla: !!d.es_pantalla, equipo_izq: String(d.equipo_izq || '').slice(0, 40), equipo_der: String(d.equipo_der || '').slice(0, 40), avisos: String(d.avisos || '').slice(0, 300), stats: {} };
  for (const [k] of STATS) {
    const p = d.stats && d.stats[k];
    const max = k === 'pos' || k === 'ppas' ? 100 : k === 'xg' ? 30 : 999;
    if (p && num(p.izq, max) != null && num(p.der, max) != null) out.stats[k] = [num(p.izq, max), num(p.der, max)];
  }
  return out;
}

// Traduce los errores de la API a mensajes para los jugadores (el detalle queda en el registro de Render).
function errorApi(e) {
  console.error('error de la API de Claude:', e.status || '', e.message);
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return new ErrorLector('La clave de la IA no es válida: revisa ANTHROPIC_API_KEY en Render.', 503);
  if (e instanceof Anthropic.RateLimitError) return new ErrorLector('La IA está recibiendo demasiadas fotos. Espera un minuto y vuelve a probar.', 429);
  if (e instanceof Anthropic.BadRequestError) return new ErrorLector('La IA no ha aceptado la foto. Si vuelve a pasar, revisa que la cuenta de Claude tenga crédito.', 502);
  if (e instanceof Anthropic.APIConnectionError) return new ErrorLector('No se pudo conectar con la IA. Inténtalo de nuevo.', 502);
  return new ErrorLector('La IA no responde ahora mismo. Inténtalo de nuevo en un rato.', 502);
}

export async function leer(base64, mediaType) {
  if (!client) client = new Anthropic();
  let response;
  try {
    response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
            { type: 'text', text: 'Lee las estadísticas de este partido.' },
          ],
        },
      ],
    });
  } catch (e) {
    if (e instanceof Anthropic.APIError) throw errorApi(e);
    throw e;
  }
  if (response.stop_reason === 'refusal') throw new ErrorLector('El lector no ha querido leer esta imagen. Prueba con otra foto.');
  if (response.stop_reason === 'max_tokens') throw new ErrorLector('El lector no terminó de leer la foto. Inténtalo otra vez.');
  const text = response.content.filter(b => b.type === 'text').map(b => b.text).join('');
  let data;
  try { data = JSON.parse(text); } catch { throw new ErrorLector('El lector devolvió una respuesta que no se entiende. Inténtalo otra vez.'); }
  const u = response.usage || {};
  console.log(`lectura: ${response.model} · entrada ${u.input_tokens} · salida ${u.output_tokens} tokens`);
  return limpiar(data);
}

// Lectura inventada para las pruebas (LECTOR_DEMO=1): no llama a la IA ni gasta crédito.
export async function demo() {
  await new Promise(r => setTimeout(r, 300));
  return limpiar({
    es_pantalla: true, equipo_izq: 'Real Madrid', equipo_der: 'FC Barcelona', avisos: 'Demo: estos números no salen de ninguna foto.',
    stats: { goles: { izq: 2, der: 1 }, pos: { izq: 56, der: 44 }, tiros: { izq: 12, der: 7 }, tap: { izq: 6, der: 3 }, xg: { izq: 1.9, der: 0.8 },
      pases: { izq: 142, der: 110 }, ppas: { izq: 88, der: 81 }, entr: { izq: 9, der: 12 }, inter: { izq: 5, der: 7 }, par: { izq: 2, der: 4 },
      faltas: { izq: 3, der: 5 }, fdj: { izq: 1, der: 0 }, cor: { izq: 5, der: 2 }, ama: { izq: 0, der: 2 }, roj: null },
  });
}
