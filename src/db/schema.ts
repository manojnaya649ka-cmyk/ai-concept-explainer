import { relations } from 'drizzle-orm';
import { integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import type {
  DifficultyLevel,
  QuizQuestion,
  StepItem,
  WorkedExample,
} from '../types/concept.ts';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const savedExplanations = pgTable('saved_explanations', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  subject: text('subject').notNull(),
  difficulty: text('difficulty').$type<DifficultyLevel>().notNull(),
  readTimeMinutes: integer('read_time_minutes').notNull(),
  simpleDefinition: text('simple_definition').notNull(),
  whyItMatters: text('why_it_matters').notNull(),
  realLifeAnalogy: text('real_life_analogy').notNull(),
  stepByStep: jsonb('step_by_step').$type<StepItem[]>().notNull(),
  workedExample: jsonb('worked_example').$type<WorkedExample>().notNull(),
  keyPoints: jsonb('key_points').$type<string[]>().notNull(),
  shortRecap: text('short_recap').notNull(),
  quizQuestions: jsonb('quiz_questions').$type<QuizQuestion[]>().notNull(),
  nextTopics: jsonb('next_topics').$type<string[]>().notNull(),
  source: text('source').$type<'sample' | 'gemini'>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  savedExplanations: many(savedExplanations),
}));

export const savedExplanationsRelations = relations(savedExplanations, ({ one }) => ({
  author: one(users, {
    fields: [savedExplanations.userId],
    references: [users.id],
  }),
}));

export type DbUser = typeof users.$inferSelect;
export type DbSavedExplanation = typeof savedExplanations.$inferSelect;
