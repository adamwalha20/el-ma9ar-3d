// Vercel Serverless Function: POST /api/generate-3d
// Uses GEMINI_API_KEY from Vercel Environment Variables to turn a photo into a multi-part 3D Three.js blueprint!

const PROMPT = `You are a 3D architectural furniture sculptor for Three.js.
Look at the user's photo of an item/furniture they bought for their home.
Return ONLY valid JSON (no markdown fences) describing a realistic, recognizable, multi-part 3D model made of 6 to 24 geometric primitives.

Coordinate system:
- Y is UP, floor is y = 0.
- Center the object horizontally around x = 0, z = 0, facing +Z.
- Use realistic real-world dimensions in meters (e.g. chair ~0.6m wide, sofa ~2.0m wide, fridge ~0.7m wide × 1.8m tall, lamp ~0.4m × 1.5m).
- Include realistic structural details: legs, seat/cushion, backrest, armrests, tabletop, doors/handles, screen, shade, pot/foliage, etc.
- Match the EXACT colors visible in the photo using hex codes.

JSON schema:
{
  "name": "Short French name of the object (e.g. Fauteuil Velours Bleu)",
  "category": "Meuble" | "Déco" | "Électroménager" | "Matériaux" | "Jardin",
  "width": number (meters),
  "height": number (meters),
  "depth": number (meters),
  "parts": [
    {
      "type": "box" | "cylinder" | "sphere" | "cone" | "torus",
      "pos": [x, y, z],
      "size": [sx, sy, sz],
      "rot": [rx, ry, rz],
      "color": "#rrggbb",
      "roughness": 0.0 to 1.0,
      "metalness": 0.0 to 1.0,
      "emissive": "#rrggbb" (optional, for lamps/screens)
    }
  ]
}
For "box": size = [width, height, depth].
For "cylinder": size = [radiusTop, height, radiusBottom].
For "sphere": size = [radiusX, radiusY, radiusZ].
For "cone": size = [radius, height, radius].
For "torus": size = [radius, tubeRadius, 0].`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(400).json({ error: 'NO_SERVER_KEY' });
  }

  try {
    const { imageBase64, mimeType = 'image/jpeg', hintName = '' } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ error: 'Missing imageBase64' });
    }

    const userText = hintName
      ? `${PROMPT}\nUser hint for the item: "${hintName}".`
      : PROMPT;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: userText },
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

    if (!geminiRes.ok) {
      const errTxt = await geminiRes.text();
      return res.status(geminiRes.status).json({ error: 'Gemini API error', details: errTxt });
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const blueprint = JSON.parse(cleaned);

    if (!Array.isArray(blueprint.parts) || blueprint.parts.length === 0) {
      return res.status(500).json({ error: 'Invalid 3D blueprint returned by Gemini' });
    }

    return res.status(200).json(blueprint);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to generate 3D model' });
  }
}
