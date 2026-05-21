/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header for telemetry
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. Running in mock mode.");
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const ai = getGeminiClient();

// API 1: AI Weakness Analysis & Feedback
app.post('/api/gemini/analyze', async (req, res) => {
  try {
    const { stats, errorByChar, slowKeys } = req.body;

    if (!stats) {
      return res.status(400).json({ error: 'Stats payload is required' });
    }

    if (!ai) {
      // Return beautiful mock results if API key is not present
      const mostMissed = Object.keys(errorByChar || {}).sort((a, b) => errorByChar[b] - errorByChar[a]).slice(0, 3);
      const weak = mostMissed.length > 0 ? mostMissed : ['f', 'j'];
      return res.json({
        weakLetters: weak,
        weakPatterns: weak.map(l => l + l),
        primaryIssue: stats.accuracy < 90 ? 'accuracy' : 'speed',
        insight: `Maintain steady rhythm rather than rushing key sequences. Focusing on tactile alignment with the home row will quickly resolve standard spacing delays.`,
        nextFocus: `Practice slow pacing drills specifically repeating: ${weak.join(', ')}.`
      });
    }

    // Sort and find slowest keys
    const slowKeyNames = Object.keys(slowKeys || {})
      .filter((k) => slowKeys[k] > 400)
      .slice(0, 4);

    const missedChars = Object.keys(errorByChar || {})
      .sort((a, b) => errorByChar[b] - errorByChar[a])
      .slice(0, 4);

    const prompt = `
You are a professional typing coach. Analyze this typing session.

Session Data:
- WPM: ${stats.wpm}
- Accuracy: ${stats.accuracy}%
- Consistency: ${stats.consistency}%
- Error breakdown (char counts): ${JSON.stringify(errorByChar)}
- Slow keys (>400ms avg): ${slowKeyNames.join(', ')}
- Most missed chars: ${missedChars.join(', ')}

Strict coaching constraints:
- Keep the insight to 1-2 powerful, professional sentences referencing actual metrics.
- Tone: encouraging, direct, expert.
- Do NOT say 'Great job!' or other generic praise.
- Do NOT use emojis in responses.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are an elite educational typing systems architect. Analyze metrics and provide structured corrective feedback.",
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weakLetters: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of individual characters that caused the highest error rates or delays."
            },
            weakPatterns: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Array of common double-letter or character transitions (size 2-3) the user struggles with."
            },
            primaryIssue: {
              type: Type.STRING,
              description: "Must be exactly 'speed', 'accuracy', or 'consistency'."
            },
            insight: {
              type: Type.STRING,
              description: "Max 2 direct professional sentences explaining the core technical vulnerability in their mechanical habits."
            },
            nextFocus: {
              type: Type.STRING,
              description: "Specific training instructions to overcome this particular pattern."
            }
          },
          required: ['weakLetters', 'weakPatterns', 'primaryIssue', 'insight', 'nextFocus']
        }
      }
    });

    const resultText = response.text || "{}";
    const resultObj = JSON.parse(resultText);
    res.json(resultObj);

  } catch (error: any) {
    console.error('Gemini Analyze API Error:', error);
    res.status(500).json({
      error: 'Failed to evaluate stats via Gemini AI',
      details: error.message || error,
      fallback: {
        weakLetters: ['t', 'h'],
        weakPatterns: ['th'],
        primaryIssue: 'accuracy',
        insight: 'Stablize finger resting posture to maintain central target accuracy.',
        nextFocus: 'Target core vowels and neighboring transition strings.'
      }
    });
  }
});

// API 2: Personalized Practice Text Generator
app.post('/api/gemini/generate-practice', async (req, res) => {
  try {
    const { language, level, weakLetters, weakPatterns } = req.body;

    const langName = language === 'bangla' ? 'Bangla (Bengali Unicode script)' : 'English';
    const letters = (weakLetters && weakLetters.length > 0) ? weakLetters : ['r', 'e', 'c', 't'];
    const patterns = (weakPatterns && weakPatterns.length > 0) ? weakPatterns : ['re', 'ct'];

    if (!ai) {
      // Fallback pre-generated custom practice drill
      const fallbackEnglish = `The correct character practice relies deep on focus. Real training creates rhythmic typing speed without accuracy trade-offs. Repeat each targeted keystroke carefully.`;
      const fallbackBangla = `সুন্দর স্বপ্ন সফল করতে নতুন নিয়মে টাইপ করুন। কীবোর্ডের ক খ গ ঘ চাবি নিয়মিত অভ্যাস করলে আপনার লেখার নির্ভুলতা অনেক বাড়বে।`;
      return res.json({ text: language === 'bangla' ? fallbackBangla : fallbackEnglish });
    }

    const prompt = `
Generate a professional, fully coherent, and helpful typing test paragraph in the ${langName} language for a${level === 'beginner' ? ' complete beginner' : ' ' + level} typographic student.

Special requirement:
- The text must heavily incorporate and repeat the following struggling keys and letter patterns:
  * Letters: ${letters.join(', ')}
  * Patterns: ${patterns.join(', ')}
- Ensure the text contains exactly 18 to 28 normal readable words.
- Do NOT output any explanation, markdown backticks, or labels. Simply return a JSON containing the text.
- If in Bangla: use proper, beautiful, gramatically elegant Unicode Bangla sentences.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "The complete fluid typing training text with repeated weak characters."
            }
          },
          required: ['text']
        }
      }
    });

    const resultObj = JSON.parse(response.text || '{"text": ""}');
    res.json(resultObj);

  } catch (error: any) {
    console.error('Gemini Practice Text Generator Error:', error);
    res.status(500).json({
      error: 'Failed to generate tailored practice text from Gemini AI',
      details: error.message || error,
      fallbackText: `Practice continuous tracking movements across core clusters. This creates sustained speed limits.`
    });
  }
});

// Serve frontend assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    // Vite middleware for fast development feedback loop
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets compiled inside /dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server successfully started, running on http://localhost:${PORT}`);
  });
}

startServer();
