import { useCallback } from 'react';
import { Vocabulary } from '@/types/vocabulary';
import { updateVocabulariesMemorized, updateVocabulary } from '@/actions/vocabulary';

export function useWordModification(
  setVocabularies: React.Dispatch<React.SetStateAction<Vocabulary[]>>
) {
  const handleSetMemorized = useCallback(
    async (word: Vocabulary, memorized: boolean) => {
      setVocabularies((prev) =>
        prev.map((vocab) => (vocab.id === word.id ? { ...vocab, memorized } : vocab))
      );

      try {
        await updateVocabulary({ ...word, memorized });
      } catch (error) {
        console.error('Failed to update memorized status:', error);
        setVocabularies((prev) =>
          prev.map((vocab) => (vocab.id === word.id ? { ...vocab, memorized: word.memorized } : vocab))
        );
        throw error;
      }
    },
    [setVocabularies]
  );

  const handleSetManyMemorized = useCallback(
    async (words: Vocabulary[], memorized: boolean) => {
      if (words.length === 0) return;

      const ids = new Set(words.map((word) => word.id));
      const previousStates = new Map(words.map((word) => [word.id, Boolean(word.memorized)]));
      setVocabularies((prev) =>
        prev.map((word) => (ids.has(word.id) ? { ...word, memorized } : word))
      );

      try {
        await updateVocabulariesMemorized([...ids], memorized);
      } catch (error) {
        console.error('Failed to update memorized status:', error);
        setVocabularies((prev) =>
          prev.map((word) =>
            previousStates.has(word.id)
              ? { ...word, memorized: previousStates.get(word.id) }
              : word
          )
        );
        throw error;
      }
    },
    [setVocabularies]
  );

  return {
    handleSetMemorized,
    handleSetManyMemorized,
  };
}
