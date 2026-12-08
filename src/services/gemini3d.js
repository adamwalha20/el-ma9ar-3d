const GEMINI_KEY_STORAGE = 'el_ma9ar_gemini_api_key';

const CLIENT_PROMPT = `You are a 3D architectural furniture sculptor for Three.js.
Look at the user's photo of an item/furniture they bought for their home.
Return ONLY valid JSON (no markdown fences) describing a realistic, recognizable, multi-part 3D model made of 6 to 24 geometric primitives.

Coordinate system:
- Y is UP, floor is y = 0.
- Center the object horizontally around x = 0, z = 0, facing +Z.
- Use realistic real-world dimensions in meters (e.g. chair ~0.6m wide, sofa ~2.0m wide, fridge ~0.7m wide x 1.8m tall, lamp ~0.4m x 1.5m).
- Include realistic structural details: legs, seat/cushion, backrest, armrests, tabletop, doors/handles, screen, shade, pot/foliage, etc.
- Match the EXACT colors visible in the photo using hex codes.

JSON schema:
{
  "name": "Short French name of the object (e.g. Fauteuil Velours Bleu)",
  "category": "Meuble" | "Déco" | "Électroménager" | "Matériaux" | "Jardin",
  "width": number,
  "height": number,
  "depth": number,
  "parts": [
    {
      "type": "box" | "cylinder" | "sphere" | "cone" | "torus",
      "pos": [x, y, z],
      "size": [sx, sy, sz],
      "rot": [rx, ry, rz],
      "color": "#rrggbb",
      "roughness": 0.0 to 1.0,
      "metalness": 0.0 to 1.0,
      "emissive": "#rrggbb"
    }
  ]
}
For "box": size = [width, height, depth].
For "cylinder": size = [radiusTop, height, radiusBottom].
For "sphere": size = [radiusX, radiusY, radiusZ].
For "cone": size = [radius, height, radius].
For "torus": size = [radius, tubeRadius, 0].`;

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  try {
    if (key) localStorage.setItem(GEMINI_KEY_STORAGE, key.trim());
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch {
    // ignore
  }
}

function splitDataUrl(dataUrl) {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl || '');
  if (!match) return { mimeType: 'image/jpeg', imageBase64: '' };
  return { mimeType: match[1], imageBase64: match[2] };
}

export async function generate3DFromPhoto({ imageDataUrl, hintName = '', userApiKey = '' }) {
  const { mimeType, imageBase64 } = splitDataUrl(imageDataUrl);
  if (!imageBase64) throw new Error('Image invalide.');

  // 1. Try Vercel Serverless Endpoint (/api/generate-3d) first if user didn't force a personal key
  if (!userApiKey) {
    try {
      const serverRes = await fetch('/api/generate-3d', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mimeType, hintName }),
      });
      if (serverRes.ok) {
        return await serverRes.json();
      }
      const errData = await serverRes.json().catch(() => ({}));
      if (errData.error !== 'NO_SERVER_KEY' && serverRes.status !== 404) {
        throw new Error(errData.error || 'Erreur serveur Gemini');
      }
    } catch (e) {
      // Fall through to client key if local dev or no server env var
      if (e.message && !e.message.includes('Failed to fetch') && !e.message.includes('Unexpected token')) {
        throw e;
      }
    }
  }

  // 2. Use personal Gemini API key (works on localhost AND Vercel without server env var!)
  const key = (userApiKey || getSavedGeminiKey()).trim();
  if (!key) {
    throw new Error('NEED_API_KEY');
  }

  const prompt = hintName
    ? `${CLIENT_PROMPT}\nUser hint for the item: "${hintName}".`
    : CLIENT_PROMPT;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inline_data: { mime_type: mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.35,
        },
      }),
    }
  );

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Erreur Gemini (${res.status}) : vérifiez votre clé API. ${txt.slice(0, 120)}`);
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const blueprint = JSON.parse(cleaned);

  if (!Array.isArray(blueprint.parts) || blueprint.parts.length === 0) {
    throw new Error('Gemini n’a pas renvoyé de géométrie 3D valide.');
  }

  return blueprint;
}
