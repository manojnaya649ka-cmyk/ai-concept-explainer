import type { ConceptExplanation, SavedExplanationItem } from '../types/concept';

function extractErrorMessage(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === 'object' &&
    'error' in data &&
    typeof (data as { error: unknown }).error === 'string'
  ) {
    return (data as { error: string }).error;
  }
  return fallback;
}

export async function fetchSavedExplanations(
  idToken: string,
): Promise<SavedExplanationItem[]> {
  const response = await fetch('/api/saved-explanations', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  const data = (await response.json().catch(() => null)) as
    | { items?: SavedExplanationItem[]; error?: string }
    | null;

  if (!response.ok || !data || !Array.isArray(data.items)) {
    throw new Error(
      extractErrorMessage(
        data,
        'Unable to load your saved explanations right now.',
      ),
    );
  }

  return data.items;
}

export async function saveExplanationToDb(
  idToken: string,
  explanation: ConceptExplanation,
): Promise<SavedExplanationItem> {
  const response = await fetch('/api/saved-explanations', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify(explanation),
  });

  const data = (await response.json().catch(() => null)) as
    | { item?: SavedExplanationItem; error?: string }
    | null;

  if (!response.ok || !data?.item) {
    throw new Error(
      extractErrorMessage(
        data,
        'Unable to save this explanation right now. Please try again.',
      ),
    );
  }

  return data.item;
}

export async function deleteSavedExplanationFromDb(
  idToken: string,
  id: number,
): Promise<void> {
  const response = await fetch(`/api/saved-explanations/${id}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      extractErrorMessage(
        data,
        'Unable to delete this saved explanation right now.',
      ),
    );
  }
}
