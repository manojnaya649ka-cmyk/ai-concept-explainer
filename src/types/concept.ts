export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SubjectOption =
  | ''
  | 'Computer Science'
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Economics'
  | 'Databases & Systems'
  | 'Artificial Intelligence';

export interface StepItem {
  stepTitle: string;
  description: string;
}

export interface WorkedExample {
  title: string;
  description: string;
  snippet?: string;
  snippetLabel?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ConceptExplanation {
  title: string;
  subject: string;
  difficulty: DifficultyLevel;
  readTimeMinutes: number;
  simpleDefinition: string;
  whyItMatters: string;
  realLifeAnalogy: string;
  stepByStep: StepItem[];
  workedExample: WorkedExample;
  keyPoints: string[];
  shortRecap: string;
  quizQuestions: QuizQuestion[];
  nextTopics: string[];
  source: 'sample' | 'gemini';
}

export interface ExplainRequestPayload {
  topic: string;
  difficulty: DifficultyLevel;
  subject?: string;
  mode?: 'explain' | 'simplify';
}

export interface AnotherExampleRequestPayload {
  topic: string;
  difficulty: DifficultyLevel;
  subject?: string;
  previousExampleTitle?: string;
}

export interface RegenerateQuizRequestPayload {
  topic: string;
  difficulty: DifficultyLevel;
  subject?: string;
  previousQuestions?: string[];
}

export interface SavedExplanationItem extends ConceptExplanation {
  id: number;
  createdAt: string;
}
