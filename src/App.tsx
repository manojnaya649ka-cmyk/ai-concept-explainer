/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { AboutSection } from './components/AboutSection';
import { ExplanationResults } from './components/ExplanationResults';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { SavedExplanationsSection } from './components/SavedExplanationsSection';
import { MAX_TOPIC_LENGTH, TopicExplorer } from './components/TopicExplorer';
import { useAuth } from './contexts/AuthContext';
import {
  findSampleExplanation,
  SAMPLE_EXPLANATIONS,
} from './data/sampleExplanations';
import {
  fetchAnotherExample,
  fetchConceptExplanation,
  fetchNewQuizQuestions,
} from './services/conceptApi';
import {
  deleteSavedExplanationFromDb,
  fetchSavedExplanations,
  saveExplanationToDb,
} from './services/savedExplanationsApi';
import type {
  ConceptExplanation,
  DifficultyLevel,
  SavedExplanationItem,
  SubjectOption,
} from './types/concept';

export default function App() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const {
    user,
    authReady,
    isSigningIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
    getIdToken,
  } = useAuth();

  const [topic, setTopic] = useState<string>('');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Beginner');
  const [subject, setSubject] = useState<SubjectOption>('');
  const [explanation, setExplanation] = useState<ConceptExplanation | null>(
    SAMPLE_EXPLANATIONS['Pointers in C'].Beginner,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingLabel, setLoadingLabel] = useState<string>(
    'Creating your explanation...',
  );
  const [isGeneratingExample, setIsGeneratingExample] = useState<boolean>(false);
  const [isRegeneratingQuiz, setIsRegeneratingQuiz] = useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);
  const [exampleError, setExampleError] = useState<string | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [savedExplanations, setSavedExplanations] = useState<SavedExplanationItem[]>([]);
  const [isLoadingSaved, setIsLoadingSaved] = useState<boolean>(false);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [activeSavedId, setActiveSavedId] = useState<number | null>(null);
  const [deletingSavedId, setDeletingSavedId] = useState<number | null>(null);
  const savedFetchSeqRef = useRef(0);

  const loadSavedExplanations = useCallback(async () => {
    const fetchSeq = ++savedFetchSeqRef.current;

    if (!user) {
      setSavedExplanations([]);
      setSavedError(null);
      return;
    }

    setIsLoadingSaved(true);
    setSavedError(null);
    try {
      const token = await getIdToken();
      if (!token) {
        if (savedFetchSeqRef.current === fetchSeq) {
          setSavedExplanations([]);
        }
        return;
      }
      const items = await fetchSavedExplanations(token);
      if (savedFetchSeqRef.current === fetchSeq) {
        setSavedExplanations(items);
      }
    } catch (err: unknown) {
      if (savedFetchSeqRef.current === fetchSeq) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load your saved explanations right now.';
        setSavedError(message);
      }
    } finally {
      if (savedFetchSeqRef.current === fetchSeq) {
        setIsLoadingSaved(false);
      }
    }
  }, [user, getIdToken]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setSavedExplanations([]);
      setSavedError(null);
      setActiveSavedId(null);
      setSaveError(null);
      return;
    }
    void loadSavedExplanations();
  }, [authReady, user, loadSavedExplanations]);

  const activeExampleTopic =
    explanation?.source === 'sample' ? explanation.title : null;

  const currentSampleFallback = findSampleExplanation(
    topic || explanation?.title || '',
    difficulty,
  );

  const scrollToResults = () => {
    const el = document.getElementById('results');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFocusInput = () => {
    inputRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTopicChange = (value: string) => {
    setTopic(value);
    if (validationError) {
      if (value.trim().length > 0 && value.trim().length <= MAX_TOPIC_LENGTH) {
        setValidationError(null);
      }
    }
  };

  const handleClearTopic = () => {
    setTopic('');
    setSubject('');
    setValidationError(null);
    setError(null);
    setExampleError(null);
    setQuizError(null);
    setSaveError(null);
    inputRef.current?.focus();
  };

  const runAiExplanation = async (
    targetTopic: string,
    targetDifficulty: DifficultyLevel,
    targetSubject: SubjectOption,
    mode: 'explain' | 'simplify' = 'explain',
  ) => {
    const trimmed = targetTopic.trim();
    if (!trimmed) {
      setValidationError('Please enter a topic before clicking Explain Concept.');
      inputRef.current?.focus();
      return;
    }

    if (trimmed.length > MAX_TOPIC_LENGTH) {
      setValidationError(
        `Please keep your topic within ${MAX_TOPIC_LENGTH} characters.`,
      );
      inputRef.current?.focus();
      return;
    }

    setValidationError(null);
    setLoadingLabel(
      mode === 'simplify'
        ? 'Simplifying explanation...'
        : 'Creating your explanation...',
    );
    setIsLoading(true);
    setError(null);
    setExampleError(null);
    setQuizError(null);
    setSaveError(null);
    setActiveSavedId(null);
    scrollToResults();

    try {
      const result = await fetchConceptExplanation({
        topic: trimmed,
        difficulty: targetDifficulty,
        subject: targetSubject || undefined,
        mode,
      });
      setExplanation(result);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to explain this concept right now. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await runAiExplanation(topic, difficulty, subject, 'explain');
  };

  const handleSelectExample = (
    exampleLabel: string,
    exampleSubject: Exclude<SubjectOption, ''>,
  ) => {
    setTopic(exampleLabel);
    setSubject(exampleSubject);
    setValidationError(null);
    setError(null);
    setExampleError(null);
    setQuizError(null);
    setSaveError(null);
    setActiveSavedId(null);

    const sample = findSampleExplanation(exampleLabel, difficulty);
    if (sample) {
      setExplanation(sample);
      scrollToResults();
    }
  };

  const handleDifficultyChange = async (nextDifficulty: DifficultyLevel) => {
    setDifficulty(nextDifficulty);

    if (explanation?.source === 'sample') {
      const updatedSample = findSampleExplanation(
        explanation.title,
        nextDifficulty,
      );
      if (updatedSample) {
        setError(null);
        setExampleError(null);
        setQuizError(null);
        setSaveError(null);
        setActiveSavedId(null);
        setExplanation(updatedSample);
      }
      return;
    }

    const activeTopic = topic.trim() || explanation?.title;
    if (explanation?.source === 'gemini' && activeTopic) {
      await runAiExplanation(activeTopic, nextDifficulty, subject, 'explain');
    }
  };

  const handleRegenerateWithAi = async () => {
    const targetTopic = topic.trim() || explanation?.title || '';
    if (!targetTopic) return;
    setTopic(targetTopic);
    await runAiExplanation(targetTopic, difficulty, subject, 'explain');
  };

  const handleExplainMoreSimply = async () => {
    const targetTopic = topic.trim() || explanation?.title || '';
    if (!targetTopic) return;
    setTopic(targetTopic);
    await runAiExplanation(targetTopic, difficulty, subject, 'simplify');
  };

  const handleGiveAnotherExample = async () => {
    if (!explanation || isGeneratingExample) return;
    setIsGeneratingExample(true);
    setExampleError(null);
    setSaveError(null);

    try {
      const nextExample = await fetchAnotherExample({
        topic: explanation.title,
        difficulty: explanation.difficulty,
        subject: explanation.subject,
        previousExampleTitle: explanation.workedExample.title,
      });
      setActiveSavedId(null);
      setExplanation((prev) =>
        prev
          ? {
              ...prev,
              workedExample: nextExample,
              source: 'gemini',
            }
          : prev,
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to generate another example right now. Please try again.';
      setExampleError(message);
    } finally {
      setIsGeneratingExample(false);
    }
  };

  const handleGenerateQuizAgain = async () => {
    if (!explanation || isRegeneratingQuiz) return;
    setIsRegeneratingQuiz(true);
    setQuizError(null);
    setSaveError(null);

    try {
      const freshQuestions = await fetchNewQuizQuestions({
        topic: explanation.title,
        difficulty: explanation.difficulty,
        subject: explanation.subject,
        previousQuestions: explanation.quizQuestions.map((q) => q.question),
      });
      setActiveSavedId(null);
      setExplanation((prev) =>
        prev
          ? {
              ...prev,
              quizQuestions: freshQuestions,
              source: 'gemini',
            }
          : prev,
      );
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to generate new quiz questions right now. Please try again.';
      setQuizError(message);
    } finally {
      setIsRegeneratingQuiz(false);
    }
  };

  const handleUseSampleFallback = () => {
    if (!currentSampleFallback) return;
    setError(null);
    setExampleError(null);
    setQuizError(null);
    setSaveError(null);
    setActiveSavedId(null);
    setExplanation(currentSampleFallback);
  };

  const handleExploreNextTopic = async (nextTopic: string) => {
    setTopic(nextTopic);
    setValidationError(null);
    const matchingSample = findSampleExplanation(nextTopic, difficulty);
    if (matchingSample) {
      setError(null);
      setExampleError(null);
      setQuizError(null);
      setSaveError(null);
      setActiveSavedId(null);
      setExplanation(matchingSample);
      scrollToResults();
      return;
    }
    await runAiExplanation(nextTopic, difficulty, subject, 'explain');
  };

  const handleSaveExplanation = async () => {
    if (!explanation || isSaving) return;
    setSaveError(null);

    let token: string | null = null;
    if (!user) {
      const signedInUser = await signInWithGoogle();
      if (!signedInUser) {
        return;
      }
      token = await signedInUser.getIdToken();
    } else {
      token = await getIdToken();
    }

    if (!token) {
      setSaveError('Please sign in with Google to save this explanation.');
      return;
    }

    setIsSaving(true);
    try {
      const saved = await saveExplanationToDb(token, explanation);
      savedFetchSeqRef.current += 1;
      setIsLoadingSaved(false);
      setSavedExplanations((prev) => [
        saved,
        ...prev.filter((entry) => entry.id !== saved.id),
      ]);
      setActiveSavedId(saved.id);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to save this explanation right now. Please try again.';
      setSaveError(message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenSavedExplanation = (item: SavedExplanationItem) => {
    setTopic(item.title);
    setDifficulty(item.difficulty);
    setValidationError(null);
    setError(null);
    setExampleError(null);
    setQuizError(null);
    setSaveError(null);
    setExplanation(item);
    setActiveSavedId(item.id);
    scrollToResults();
  };

  const handleDeleteSavedExplanation = async (id: number) => {
    if (!user || deletingSavedId !== null) return;
    setSavedError(null);
    setDeletingSavedId(id);

    try {
      const token = await getIdToken();
      if (!token) {
        setSavedError('Please sign in again to delete saved explanations.');
        return;
      }
      await deleteSavedExplanationFromDb(token, id);
      savedFetchSeqRef.current += 1;
      setSavedExplanations((prev) => prev.filter((item) => item.id !== id));
      if (activeSavedId === id) {
        setActiveSavedId(null);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to delete this saved explanation right now.';
      setSavedError(message);
    } finally {
      setDeletingSavedId(null);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <Navbar
          user={user}
          authReady={authReady}
          isSigningIn={isSigningIn}
          savedCount={savedExplanations.length}
          onSelectTopicCta={handleFocusInput}
          onSignIn={() => {
            void signInWithGoogle();
          }}
          onSignOut={() => {
            void signOutUser();
          }}
        />

        {authError && (
          <div
            role="alert"
            className="border-b border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900"
          >
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 sm:px-2 lg:px-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                <span>{authError}</span>
              </div>
              <button
                type="button"
                onClick={clearAuthError}
                aria-label="Dismiss sign-in notice"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          <TopicExplorer
            topic={topic}
            difficulty={difficulty}
            subject={subject}
            activeExampleTopic={activeExampleTopic}
            validationError={validationError}
            isLoading={isLoading}
            inputRef={inputRef}
            onTopicChange={handleTopicChange}
            onDifficultyChange={handleDifficultyChange}
            onSubjectChange={setSubject}
            onSubmit={handleSubmit}
            onClearTopic={handleClearTopic}
            onSelectExample={handleSelectExample}
          />

          {user && (
            <SavedExplanationsSection
              items={savedExplanations}
              activeSavedId={activeSavedId}
              isLoading={isLoadingSaved}
              deletingId={deletingSavedId}
              error={savedError}
              onRefresh={() => {
                void loadSavedExplanations();
              }}
              onOpen={handleOpenSavedExplanation}
              onDelete={(id) => {
                void handleDeleteSavedExplanation(id);
              }}
            />
          )}

          <ExplanationResults
            explanation={explanation}
            isLoading={isLoading}
            loadingLabel={loadingLabel}
            isGeneratingExample={isGeneratingExample}
            isRegeneratingQuiz={isRegeneratingQuiz}
            isSaving={isSaving}
            isSavedCurrent={activeSavedId !== null}
            isAuthenticated={Boolean(user)}
            error={error}
            exampleError={exampleError}
            quizError={quizError}
            saveError={saveError}
            hasSampleFallback={Boolean(currentSampleFallback)}
            onExplainMoreSimply={handleExplainMoreSimply}
            onGiveAnotherExample={handleGiveAnotherExample}
            onGenerateQuizAgain={handleGenerateQuizAgain}
            onRegenerateWithAi={handleRegenerateWithAi}
            onSaveExplanation={() => {
              void handleSaveExplanation();
            }}
            onUseSampleFallback={handleUseSampleFallback}
            onExploreTopic={handleExploreNextTopic}
          />

          <AboutSection />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
