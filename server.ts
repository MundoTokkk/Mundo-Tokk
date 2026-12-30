import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Audio TTS requires apiVersion: "v1beta"
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const introAudioCache = new Map<string, string[]>();

async function synthesizeKidShout(
  gameName: string,
  voice: string,
  style: string
): Promise<string> {
  const clean = gameName.trim() || 'Mundo Tok';
  const shoutText = `¡${clean}!`;

  const interaction = await audioAi.interactions.create({
    model: 'gemini-3.8-flash-tts',
    input: [
      {
        type: 'text',
        text: shoutText,
        annotations: [
          {
            type: 'speech_metadata',
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'es-419',
          voice,
        },
      ],
    },
    store: false,
  });

  const data = interaction.output_audio?.data;
  if (!data) {
    throw new Error(`No audio data returned for voice ${voice}`);
  }
  return data;
}

const app = express();
app.use(express.json());

// Generates & caches 3 clear, joyful Latin American kids' voices cheering "¡Mundo Tok!"
app.get('/api/intro-audio', async (req, res) => {
  const rawName = typeof req.query.name === 'string' ? req.query.name : 'Mundo Tok';
  const gameName = rawName.trim().slice(0, 40) || 'Mundo Tok';
  const cacheKey = `v2:${gameName.toLowerCase()}`;

  if (introAudioCache.has(cacheKey)) {
    return res.json({
      mimeType: 'audio/wav',
      voices: introAudioCache.get(cacheKey),
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  try {
    const specs = [
      {
        voice: 'Puck',
        style:
          'Happy, energetic 8-year-old Latin American boy announcing the show title clearly and loudly with crisp diction, smiling tone, every syllable easy to understand, no slurring or screaming distortion.',
      },
      {
        voice: 'Zephyr',
        style:
          'Joyful 8-year-old Latin American girl cheering the show title clearly and brightly with crisp pronunciation, playful kids cartoon energy, every word super easy to understand.',
      },
      {
        voice: 'Kore',
        style:
          'Cheerful young Latin American kid saying the title excitedly and clearly with clean articulation, natural smiling pace, friendly kids TV intro feel.',
      },
    ];

    const voices = await Promise.all(
      specs.map((s) => synthesizeKidShout(gameName, s.voice, s.style))
    );

    introAudioCache.set(cacheKey, voices);
    return res.json({ mimeType: 'audio/wav', voices });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate intro audio';
    console.error('Error generating intro audio:', message);
    return res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
