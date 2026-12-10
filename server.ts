import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  validateConceptExplanation,
  validateQuizQuestions,
  validateWorkedExample,
} from './src/utils/validateExplanation.ts';
import { type AuthRequest, requireAuth } from './src/middleware/auth.ts';
import {
  createSavedExplanationForUser,
  deleteSavedExplanationForUser,
  getSavedExplanationByIdForUser,
  listSavedExplanationsForUser,
} from './src/db/explanations.ts';
import type { DifficultyLevel } from './src/types/concept.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const VALID_DIFFICULTIES = new Set<DifficultyLevel>([
  'Beginner',
  'Intermediate',
  'Advanced',
]);

interface ExplainBody {
  topic?: unknown;
  difficulty?: unknown;
  subject?: unknown;
  mode?: unknown;
}

interface ExampleBody {
  topic?: unknown;
  difficulty?: unknown;
  subject?: unknown;
  previousExampleTitle?: unknown;
}

interface QuizBody {
  topic?: unknown;
  difficulty?: unknown;
  subject?: unknown;
  previousQuestions?: unknown;
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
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
}

function parseJsonSafe(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  return JSON.parse(cleaned);
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : '';
      const isAuthOrQuota =
        msg.includes('API_KEY_INVALID') ||
        msg.includes('403') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('429');
      if (isAuthOrQuota || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 450 * attempt));
    }
  }
  throw lastErr;
}

function handleGeminiError(res: Response, err: unknown, fallbackMessage: string) {
  console.error('Gemini API error:', err);
  const message =
    err instanceof Error ? err.message : 'Unexpected error calling Gemini API.';

  if (
    message.includes('API_KEY_INVALID') ||
    message.includes('403') ||
    message.includes('PERMISSION_DENIED')
  ) {
    res.status(403).json({
      error:
        'Unable to authenticate with Gemini API. Please check your API key in Settings > Secrets.',
    });
    return;
  }

  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    res.status(429).json({
      error: 'Too many requests right now. Please wait a few seconds and try again.',
    });
    return;
  }

  res.status(500).json({
    error: fallbackMessage,
    ...(process.env.NODE_ENV !== 'production' ? { debug: message } : {}),
  });
}

function parseDifficulty(raw: unknown): DifficultyLevel {
  const val = typeof raw === 'string' ? raw.trim() : 'Beginner';
  return VALID_DIFFICULTIES.has(val as DifficultyLevel)
    ? (val as DifficultyLevel)
    : 'Beginner';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() &&
        process.env.GEMINI_API_KEY?.trim() !== 'MY_GEMINI_API_KEY',
    );
    res.json({
      status: 'ok',
      geminiConfigured: hasKey,
    });
  });

  app.get('/api/saved-explanations', requireAuth, async (req: AuthRequest, res: Response) => {
    if (!req.dbUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    try {
      const items = await listSavedExplanationsForUser(req.dbUser.id);
      res.json({ items });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to load saved explanations.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/saved-explanations', requireAuth, async (req: AuthRequest, res: Response) => {
    if (!req.dbUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    let validated;
    try {
      validated = validateConceptExplanation(req.body, 'Beginner', 'gemini');
      if (
        validated.title.length > 300 ||
        validated.subject.length > 120 ||
        validated.stepByStep.length > 10 ||
        validated.quizQuestions.length > 10
      ) {
        res.status(400).json({ error: 'Explanation payload exceeds allowed limits.' });
        return;
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Invalid explanation data.';
      res.status(400).json({ error: message });
      return;
    }

    try {
      const item = await createSavedExplanationForUser(req.dbUser.id, validated);
      res.status(201).json({ item });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to save this explanation right now.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/saved-explanations/:id', requireAuth, async (req: AuthRequest, res: Response) => {
    if (!req.dbUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid saved explanation ID.' });
      return;
    }

    try {
      const item = await getSavedExplanationByIdForUser(req.dbUser.id, id);
      if (!item) {
        res.status(404).json({ error: 'Saved explanation not found.' });
        return;
      }
      res.json({ item });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to open saved explanation.';
      res.status(500).json({ error: message });
    }
  });

  app.delete('/api/saved-explanations/:id', requireAuth, async (req: AuthRequest, res: Response) => {
    if (!req.dbUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid saved explanation ID.' });
      return;
    }

    try {
      const deleted = await deleteSavedExplanationForUser(req.dbUser.id, id);
      if (!deleted) {
        res.status(404).json({ error: 'Saved explanation not found.' });
        return;
      }
      res.json({ deleted: true, id });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Unable to delete saved explanation.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/explain', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as ExplainBody;
    const rawTopic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const rawSubject =
      typeof body.subject === 'string' ? body.subject.trim() : '';
    const mode = body.mode === 'simplify' ? 'simplify' : 'explain';

    if (!rawTopic) {
      res.status(400).json({
        error: 'Please enter a topic before clicking Explain Concept.',
      });
      return;
    }

    if (rawTopic.length > 200) {
      res.status(400).json({
        error: 'Please keep your topic under 200 characters.',
      });
      return;
    }

    const difficulty = parseDifficulty(body.difficulty);

    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server yet. Add GEMINI_API_KEY in Settings > Secrets, or explore the curated sample topics below.',
        code: 'GEMINI_KEY_MISSING',
      });
      return;
    }

    const subjectContext = rawSubject
      ? `Academic Subject: ${rawSubject}`
      : 'Academic Subject: Infer the most appropriate academic discipline.';

    const difficultyGuidance: Record<DifficultyLevel, string> = {
      Beginner:
        'Beginner Mode: Use very simple, everyday language suitable for high-school or first-year students. Avoid dense technical jargon, explain any unavoidable word gently, and keep sentences clear and approachable.',
      Intermediate:
        'Intermediate Mode: Target college undergraduates. Include important technical terms, standard discipline vocabulary, and clear cause-and-effect mechanisms.',
      Advanced:
        'Advanced Mode: Target upper-level undergraduate or graduate learners. Provide deeper explanations covering formal definitions, mathematical/architectural details, edge cases, trade-offs, and advanced nuances.',
    };

    const simplifyInstructions =
      mode === 'simplify'
        ? [
            'SIMPLIFY REQUEST: The student asked to explain this concept MORE SIMPLY.',
            'Rewrite every section using extra-clear, friendly, plain everyday words and shorter sentences.',
            'Avoid heavy jargon wherever possible (if a key term is essential, explain it in parentheses immediately), and provide a fresh, super intuitive analogy and easy-to-follow example.',
          ].join('\n')
        : '';

    const prompt = [
      `Explain the academic concept "${rawTopic}" for a student.`,
      subjectContext,
      mode === 'simplify'
        ? `Base level context: ${difficulty} — simplified for instant clarity.`
        : difficultyGuidance[difficulty],
      simplifyInstructions,
      'Required output sections:',
      '- Title: clear canonical concept title.',
      '- Simple Definition: crisp 2-3 sentence core definition.',
      '- Why It Matters: 2-3 sentences on real-world, academic, or career significance.',
      '- Real-Life Analogy: a vivid everyday comparison that makes the idea click.',
      '- Step-by-Step Explanation: 3 to 5 clear ordered steps explaining how it works.',
      '- Worked Example: a concrete walkthrough, plus an optional short code/formula/trace snippet if helpful.',
      '- Key Points: 4 to 5 concise takeaways students can review before an exam.',
      '- Short Recap: a crisp 1-2 sentence takeaway summary.',
      '- Quiz Questions: 3 to 5 multiple choice questions directly testing the explanation above (each with exactly 4 distinct answer options, 0-based correctIndex from 0 to 3, and a short explanation for why the correct answer is right).',
      '- Next Topics: 3 natural follow-up concepts to study next.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const validated = await generateWithRetry(async () => {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are Conceptly, a patient, accurate academic tutor for school and college students. Produce structured educational JSON tailored strictly to the requested difficulty level. Every quiz question must have exactly 4 distinct answer options and directly match the generated explanation. Never include meta commentary or markdown fences inside JSON string fields unless inside workedExample.snippet.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                subject: { type: Type.STRING },
                readTimeMinutes: { type: Type.INTEGER },
                simpleDefinition: { type: Type.STRING },
                whyItMatters: { type: Type.STRING },
                realLifeAnalogy: { type: Type.STRING },
                stepByStep: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stepTitle: { type: Type.STRING },
                      description: { type: Type.STRING },
                    },
                    required: ['stepTitle', 'description'],
                  },
                },
                workedExample: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    snippet: { type: Type.STRING },
                    snippetLabel: { type: Type.STRING },
                  },
                  required: ['title', 'description'],
                },
                keyPoints: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                shortRecap: { type: Type.STRING },
                quizQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation'],
                  },
                },
                nextTopics: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
              required: [
                'title',
                'subject',
                'readTimeMinutes',
                'simpleDefinition',
                'whyItMatters',
                'realLifeAnalogy',
                'stepByStep',
                'workedExample',
                'keyPoints',
                'shortRecap',
                'quizQuestions',
                'nextTopics',
              ],
            },
          },
        });

        const rawJson = (response.text ?? '').trim();
        if (!rawJson) {
          throw new Error('Empty response from AI model.');
        }

        const parsed = parseJsonSafe(rawJson);
        const effectiveDifficulty: DifficultyLevel =
          mode === 'simplify' ? 'Beginner' : difficulty;
        return validateConceptExplanation(parsed, effectiveDifficulty, 'gemini');
      });

      res.json(validated);
    } catch (err: unknown) {
      handleGeminiError(
        res,
        err,
        'Something went wrong while creating your explanation. Please try again.',
      );
    }
  });

  app.post('/api/explain/example', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as ExampleBody;
    const rawTopic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const rawSubject =
      typeof body.subject === 'string' ? body.subject.trim() : '';
    const previousExampleTitle =
      typeof body.previousExampleTitle === 'string'
        ? body.previousExampleTitle.trim()
        : '';

    if (!rawTopic || rawTopic.length > 200) {
      res.status(400).json({
        error: 'A valid topic (1-200 characters) is required to generate another example.',
      });
      return;
    }

    const difficulty = parseDifficulty(body.difficulty);
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server yet. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const prompt = [
      `Generate ONE brand-new worked example for the academic concept "${rawTopic}".`,
      rawSubject ? `Subject: ${rawSubject}` : '',
      `Target Difficulty: ${difficulty}.`,
      previousExampleTitle
        ? `IMPORTANT: Do NOT repeat the previous example ("${previousExampleTitle}"). Choose a noticeably different scenario, dataset, or angle.`
        : '',
      'Include a clear title, a helpful 2-3 sentence description, and an optional short code/formula/trace snippet with snippetLabel if helpful.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const validatedExample = await generateWithRetry(async () => {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are Conceptly, an academic tutor. Return valid JSON for a single distinct worked example.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                snippet: { type: Type.STRING },
                snippetLabel: { type: Type.STRING },
              },
              required: ['title', 'description'],
            },
          },
        });

        const rawJson = (response.text ?? '').trim();
        if (!rawJson) {
          throw new Error('Empty example response from AI model.');
        }

        return validateWorkedExample(parseJsonSafe(rawJson));
      });
      res.json({ workedExample: validatedExample });
    } catch (err: unknown) {
      handleGeminiError(
        res,
        err,
        'Unable to generate another example right now. Please try again.',
      );
    }
  });

  app.post('/api/explain/quiz', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as QuizBody;
    const rawTopic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const rawSubject =
      typeof body.subject === 'string' ? body.subject.trim() : '';
    const previousQuestions = Array.isArray(body.previousQuestions)
      ? body.previousQuestions
          .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
          .slice(0, 6)
      : [];

    if (!rawTopic || rawTopic.length > 200) {
      res.status(400).json({
        error: 'A valid topic (1-200 characters) is required to generate new quiz questions.',
      });
      return;
    }

    const difficulty = parseDifficulty(body.difficulty);
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured on the server yet. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const prompt = [
      `Create 3 to 5 fresh multiple-choice quiz questions testing the concept "${rawTopic}".`,
      rawSubject ? `Subject: ${rawSubject}` : '',
      `Difficulty Level: ${difficulty}.`,
      previousQuestions.length > 0
        ? `Avoid repeating these previous questions:\n- ${previousQuestions.join('\n- ')}`
        : '',
      'Every question MUST have exactly 4 distinct answer options, a 0-based correctIndex (0-3), and a short explanation for why the correct answer is right.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const validatedQuestions = await generateWithRetry(async () => {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are Conceptly, an academic tutor. Return valid JSON containing 3 to 5 fresh multiple-choice questions with 4 options each.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                quizQuestions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation'],
                  },
                },
              },
              required: ['quizQuestions'],
            },
          },
        });

        const rawJson = (response.text ?? '').trim();
        if (!rawJson) {
          throw new Error('Empty quiz response from AI model.');
        }

        const parsed = parseJsonSafe(rawJson) as { quizQuestions?: unknown };
        return validateQuizQuestions(parsed.quizQuestions);
      });
      res.json({ quizQuestions: validatedQuestions });
    } catch (err: unknown) {
      handleGeminiError(
        res,
        err,
        'Unable to generate new quiz questions right now. Please try again.',
      );
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Conceptly server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start Conceptly server:', error);
  process.exit(1);
});
