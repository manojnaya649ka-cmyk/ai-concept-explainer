import type {
  AnotherExampleRequestPayload,
  ConceptExplanation,
  ExplainRequestPayload,
  QuizQuestion,
  RegenerateQuizRequestPayload,
  WorkedExample,
} from '../types/concept';
import {
  validateConceptExplanation,
  validateQuizQuestions,
  validateWorkedExample,
} from '../utils/validateExplanation';

async function parseErrorOrThrow(response: Response): Promise<Record<string, unknown>> {
  const data = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;

  if (!response.ok) {
    const serverError =
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}.`;
    throw new Error(serverError);
  }

  return data;
}

export async function fetchConceptExplanation(
  payload: ExplainRequestPayload,
): Promise<ConceptExplanation> {
  const response = await fetch('/api/explain', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await parseErrorOrThrow(response);
  const expectedDifficulty =
    payload.mode === 'simplify' ? 'Beginner' : payload.difficulty;
  return validateConceptExplanation(data, expectedDifficulty, 'gemini');
}

export async function fetchAnotherExample(
  payload: AnotherExampleRequestPayload,
): Promise<WorkedExample> {
  const response = await fetch('/api/explain/example', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await parseErrorOrThrow(response);
  return validateWorkedExample(data.workedExample);
}

export async function fetchNewQuizQuestions(
  payload: RegenerateQuizRequestPayload,
): Promise<QuizQuestion[]> {
  const response = await fetch('/api/explain/quiz', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await parseErrorOrThrow(response);
  return validateQuizQuestions(data.quizQuestions);
}
