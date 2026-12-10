import type {
  ConceptExplanation,
  DifficultyLevel,
  QuizQuestion,
  StepItem,
  WorkedExample,
} from '../types/concept';

const VALID_DIFFICULTIES = new Set<DifficultyLevel>([
  'Beginner',
  'Intermediate',
  'Advanced',
]);

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function asCleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateWorkedExample(input: unknown): WorkedExample {
  if (!input || typeof input !== 'object') {
    throw new Error('Worked example payload is missing or invalid.');
  }
  const exRaw = input as Record<string, unknown>;
  const exTitle = asCleanString(exRaw.title);
  const exDescription = asCleanString(exRaw.description);
  if (!exTitle || !exDescription) {
    throw new Error('Worked example must include a title and description.');
  }
  return {
    title: exTitle,
    description: exDescription,
    ...(isNonEmptyString(exRaw.snippet)
      ? { snippet: exRaw.snippet.trim() }
      : {}),
    ...(isNonEmptyString(exRaw.snippetLabel)
      ? { snippetLabel: exRaw.snippetLabel.trim() }
      : {}),
  };
}

export function validateQuizQuestions(input: unknown): QuizQuestion[] {
  if (!Array.isArray(input) || input.length < 3) {
    throw new Error(
      'Quiz response must include 3 to 5 multiple choice questions.',
    );
  }

  const quizQuestions: QuizQuestion[] = input
    .slice(0, 5)
    .map((q): QuizQuestion | null => {
      if (!q || typeof q !== 'object') return null;
      const qObj = q as Record<string, unknown>;
      const question = asCleanString(qObj.question);
      const explanation = asCleanString(qObj.explanation);
      if (!question || !explanation || !Array.isArray(qObj.options)) {
        return null;
      }
      const cleanedOptions = qObj.options
        .map((opt) => asCleanString(opt))
        .filter((opt) => opt.length > 0);

      if (cleanedOptions.length < 4) return null;
      const options = cleanedOptions.slice(0, 4);

      const idx = Number(qObj.correctIndex);
      const correctIndex =
        Number.isInteger(idx) && idx >= 0 && idx < options.length ? idx : 0;

      return {
        question,
        options,
        correctIndex,
        explanation,
      };
    })
    .filter((q): q is QuizQuestion => q !== null);

  if (quizQuestions.length < 3) {
    throw new Error(
      'Quiz validation failed: at least 3 complete multiple choice questions with 4 options are required.',
    );
  }

  return quizQuestions;
}

export function validateConceptExplanation(
  input: unknown,
  fallbackDifficulty?: DifficultyLevel,
  fallbackSource: 'sample' | 'gemini' = 'gemini',
): ConceptExplanation {
  if (!input || typeof input !== 'object') {
    throw new Error('Explanation payload is not a valid object.');
  }

  const raw = input as Record<string, unknown>;

  const title = asCleanString(raw.title);
  const subject = asCleanString(raw.subject) || 'General Studies';
  const simpleDefinition = asCleanString(raw.simpleDefinition);
  const whyItMatters = asCleanString(raw.whyItMatters);
  const realLifeAnalogy = asCleanString(raw.realLifeAnalogy);
  const shortRecap = asCleanString(raw.shortRecap);

  if (
    !title ||
    !simpleDefinition ||
    !whyItMatters ||
    !realLifeAnalogy ||
    !shortRecap
  ) {
    throw new Error(
      'Explanation response is missing one or more required text sections.',
    );
  }

  const rawDifficulty = asCleanString(raw.difficulty) as DifficultyLevel;
  const difficulty: DifficultyLevel = VALID_DIFFICULTIES.has(rawDifficulty)
    ? rawDifficulty
    : fallbackDifficulty ?? 'Beginner';

  const rawReadTime = Number(raw.readTimeMinutes);
  const readTimeMinutes =
    Number.isFinite(rawReadTime) && rawReadTime >= 1 && rawReadTime <= 30
      ? Math.round(rawReadTime)
      : 4;

  if (!Array.isArray(raw.stepByStep) || raw.stepByStep.length < 2) {
    throw new Error('Explanation response must include step-by-step items.');
  }

  const stepByStep: StepItem[] = raw.stepByStep
    .map((item): StepItem | null => {
      if (!item || typeof item !== 'object') return null;
      const obj = item as Record<string, unknown>;
      const stepTitle = asCleanString(obj.stepTitle);
      const description = asCleanString(obj.description);
      if (!stepTitle || !description) return null;
      return { stepTitle, description };
    })
    .filter((item): item is StepItem => item !== null);

  if (stepByStep.length < 2) {
    throw new Error('Step-by-step explanation entries are incomplete.');
  }

  const workedExample = validateWorkedExample(raw.workedExample);

  if (!Array.isArray(raw.keyPoints) || raw.keyPoints.length < 2) {
    throw new Error('Explanation response must include key points.');
  }
  const keyPoints = raw.keyPoints
    .map((pt) => asCleanString(pt))
    .filter((pt) => pt.length > 0);

  if (keyPoints.length < 2) {
    throw new Error('Key points list is incomplete.');
  }

  const quizQuestions = validateQuizQuestions(raw.quizQuestions);

  const nextTopics = Array.isArray(raw.nextTopics)
    ? raw.nextTopics
        .map((t) => asCleanString(t))
        .filter((t) => t.length > 0)
        .slice(0, 4)
    : [];

  const source =
    raw.source === 'sample' || raw.source === 'gemini'
      ? raw.source
      : fallbackSource;

  return {
    title,
    subject,
    difficulty,
    readTimeMinutes,
    simpleDefinition,
    whyItMatters,
    realLifeAnalogy,
    stepByStep,
    workedExample,
    keyPoints,
    shortRecap,
    quizQuestions,
    nextTopics,
    source,
  };
}
