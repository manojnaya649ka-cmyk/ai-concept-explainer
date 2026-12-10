import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { type DbSavedExplanation, savedExplanations } from './schema.ts';
import type { ConceptExplanation } from '../types/concept.ts';

export interface SavedExplanationRecord extends ConceptExplanation {
  id: number;
  createdAt: string;
}

function mapRowToRecord(row: DbSavedExplanation): SavedExplanationRecord {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject,
    difficulty: row.difficulty,
    readTimeMinutes: row.readTimeMinutes,
    simpleDefinition: row.simpleDefinition,
    whyItMatters: row.whyItMatters,
    realLifeAnalogy: row.realLifeAnalogy,
    stepByStep: row.stepByStep,
    workedExample: row.workedExample,
    keyPoints: row.keyPoints,
    shortRecap: row.shortRecap,
    quizQuestions: row.quizQuestions,
    nextTopics: row.nextTopics,
    source: row.source,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listSavedExplanationsForUser(
  userId: number,
): Promise<SavedExplanationRecord[]> {
  try {
    const rows = await db
      .select()
      .from(savedExplanations)
      .where(eq(savedExplanations.userId, userId))
      .orderBy(desc(savedExplanations.createdAt), desc(savedExplanations.id))
      .limit(100);

    return rows.map(mapRowToRecord);
  } catch (error) {
    console.error('Database query failed while listing saved explanations:', error);
    throw new Error('Unable to load your saved explanations right now.', {
      cause: error,
    });
  }
}

export async function createSavedExplanationForUser(
  userId: number,
  explanation: ConceptExplanation,
): Promise<SavedExplanationRecord> {
  try {
    const [inserted] = await db
      .insert(savedExplanations)
      .values({
        userId,
        title: explanation.title,
        subject: explanation.subject,
        difficulty: explanation.difficulty,
        readTimeMinutes: explanation.readTimeMinutes,
        simpleDefinition: explanation.simpleDefinition,
        whyItMatters: explanation.whyItMatters,
        realLifeAnalogy: explanation.realLifeAnalogy,
        stepByStep: explanation.stepByStep,
        workedExample: explanation.workedExample,
        keyPoints: explanation.keyPoints,
        shortRecap: explanation.shortRecap,
        quizQuestions: explanation.quizQuestions,
        nextTopics: explanation.nextTopics,
        source: explanation.source,
      })
      .returning();

    return mapRowToRecord(inserted);
  } catch (error) {
    console.error('Database insert failed while saving explanation:', error);
    throw new Error('Unable to save this explanation right now. Please try again.', {
      cause: error,
    });
  }
}

export async function getSavedExplanationByIdForUser(
  userId: number,
  explanationId: number,
): Promise<SavedExplanationRecord | null> {
  try {
    const rows = await db
      .select()
      .from(savedExplanations)
      .where(
        and(
          eq(savedExplanations.id, explanationId),
          eq(savedExplanations.userId, userId),
        ),
      )
      .limit(1);

    return rows[0] ? mapRowToRecord(rows[0]) : null;
  } catch (error) {
    console.error('Database query failed while opening saved explanation:', error);
    throw new Error('Unable to open this saved explanation right now.', {
      cause: error,
    });
  }
}

export async function deleteSavedExplanationForUser(
  userId: number,
  explanationId: number,
): Promise<boolean> {
  try {
    const deleted = await db
      .delete(savedExplanations)
      .where(
        and(
          eq(savedExplanations.id, explanationId),
          eq(savedExplanations.userId, userId),
        ),
      )
      .returning({ id: savedExplanations.id });

    return deleted.length > 0;
  } catch (error) {
    console.error('Database delete failed while removing saved explanation:', error);
    throw new Error('Unable to delete this saved explanation right now.', {
      cause: error,
    });
  }
}
