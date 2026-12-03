import { useMemo, useState } from 'react';
import { Vocabulary } from '@/types/vocabulary';

interface MemorizedWordListProps {
  words: Vocabulary[];
  hasSelectedChapters: boolean;
  onRestore: (words: Vocabulary[]) => Promise<void>;
  onRestoreAll: (words: Vocabulary[]) => Promise<void>;
}

export default function MemorizedWordList({ words, hasSelectedChapters, onRestore, onRestoreAll }: MemorizedWordListProps) {
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const visibleWords = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return words;
    return words.filter((word) =>
      [word.word, ...word.definitions.map((definition) => definition.definition)]
        .some((text) => text.toLocaleLowerCase().includes(normalizedQuery))
    );
  }, [query, words]);

  const selectedWords = words.filter((word) => selectedIds.has(word.id));
  const allVisibleSelected = visibleWords.length > 0 && visibleWords.every((word) => selectedIds.has(word.id));

  const toggleVisibleSelection = () => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (allVisibleSelected) visibleWords.forEach((word) => next.delete(word.id));
      else visibleWords.forEach((word) => next.add(word.id));
      return next;
    });
  };

  const toggleWordSelection = (wordId: string) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (next.has(wordId)) next.delete(wordId);
      else next.add(wordId);
      return next;
    });
  };

  const restoreWords = async (wordsToRestore: Vocabulary[], restore: (words: Vocabulary[]) => Promise<void>) => {
    setErrorMessage('');
    setIsUpdating(true);
    try {
      await restore(wordsToRestore);
      setSelectedIds(new Set());
    } catch {
      setErrorMessage('저장하지 못했어요. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!hasSelectedChapters) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
        외운 단어를 관리하려면 먼저 단어장과 챕터를 선택해주세요.
      </div>
    );
  }

  if (words.length === 0) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center dark:border-gray-700 dark:bg-gray-800">
        <h2 className="font-semibold text-gray-800 dark:text-gray-100">외운 단어가 없어요</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          학습 화면에서 &apos;외웠어요&apos;를 누른 단어가 여기에 모여요.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="외운 단어 관리" className="space-y-4">
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">외운 단어 관리</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">현재 선택한 챕터에서 {words.length}개를 외웠어요.</p>
          </div>
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => void restoreWords(words, onRestoreAll)}
            className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-700 transition-colors hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950/40">
            챕터 전체 다시 학습
          </button>
        </div>

        <label className="mt-4 block">
          <span className="sr-only">외운 단어 검색</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="단어나 뜻으로 검색"
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:ring-indigo-900"
          />
        </label>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3 dark:border-gray-700">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={allVisibleSelected}
              onChange={toggleVisibleSelection}
              disabled={visibleWords.length === 0 || isUpdating}
              className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            {allVisibleSelected ? '검색 결과 선택 해제' : '검색 결과 전체 선택'}
          </label>
          <button
            type="button"
            disabled={selectedWords.length === 0 || isUpdating}
            onClick={() => void restoreWords(selectedWords, onRestore)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300 dark:disabled:bg-gray-700">
            선택한 {selectedWords.length}개 다시 학습
          </button>
        </div>
        {errorMessage && <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">{errorMessage}</p>}
      </div>

      {visibleWords.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-600 dark:text-gray-400">
          검색 결과가 없어요.
        </div>
      ) : (
        <ul className="space-y-2" aria-label="외운 단어 목록">
          {visibleWords.map((word) => (
            <li key={word.id}>
              <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${selectedIds.has(word.id) ? 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-700 dark:bg-indigo-950/30' : 'border-gray-200 bg-white hover:border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-600'}`}>
                <input
                  type="checkbox"
                  checked={selectedIds.has(word.id)}
                  onChange={() => toggleWordSelection(word.id)}
                  disabled={isUpdating}
                  className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="break-words font-semibold text-gray-900 dark:text-white">{word.word}</span>
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-green-300">외웠어요</span>
                  </span>
                  <span className="mt-1 block space-y-1">
                    {word.definitions.map((definition, index) => (
                      <span key={`${word.id}-${index}`} className="block text-sm text-gray-600 dark:text-gray-300">
                        {definition.partOfSpeech && <span className="mr-2 text-xs text-gray-400">{definition.partOfSpeech}</span>}
                        {definition.definition}
                      </span>
                    ))}
                  </span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
