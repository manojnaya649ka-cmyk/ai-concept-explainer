import type { ConceptExplanation } from '../types/concept';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export function formatExplanationForCopy(explanation: ConceptExplanation): string {
  const lines: string[] = [];

  lines.push(`${explanation.title}`);
  lines.push(
    `Subject: ${explanation.subject} | Difficulty: ${explanation.difficulty} | ${explanation.readTimeMinutes} min read`,
  );
  lines.push('');

  lines.push('1. Simple Definition');
  lines.push(explanation.simpleDefinition);
  lines.push('');

  lines.push('2. Why It Matters');
  lines.push(explanation.whyItMatters);
  lines.push('');

  lines.push('3. Real-Life Analogy');
  lines.push(explanation.realLifeAnalogy);
  lines.push('');

  lines.push('4. Step-by-Step Explanation');
  explanation.stepByStep.forEach((step, idx) => {
    lines.push(`${idx + 1}. ${step.stepTitle}: ${step.description}`);
  });
  lines.push('');

  lines.push(`5. Worked Example: ${explanation.workedExample.title}`);
  lines.push(explanation.workedExample.description);
  if (explanation.workedExample.snippet) {
    lines.push('');
    if (explanation.workedExample.snippetLabel) {
      lines.push(`[${explanation.workedExample.snippetLabel}]`);
    }
    lines.push(explanation.workedExample.snippet);
  }
  lines.push('');

  lines.push('6. Key Points');
  explanation.keyPoints.forEach((pt) => {
    lines.push(`- ${pt}`);
  });
  lines.push('');

  lines.push('7. Short Recap');
  lines.push(explanation.shortRecap);
  lines.push('');

  lines.push('8. Quick Quiz');
  explanation.quizQuestions.forEach((q, idx) => {
    lines.push(`Q${idx + 1}. ${q.question}`);
    q.options.forEach((opt, optIdx) => {
      lines.push(`  ${OPTION_LABELS[optIdx] ?? optIdx + 1}) ${opt}`);
    });
    const answerLabel = OPTION_LABELS[q.correctIndex] ?? String(q.correctIndex + 1);
    lines.push(`  Answer: ${answerLabel} — ${q.explanation}`);
  });

  return lines.join('\n');
}
