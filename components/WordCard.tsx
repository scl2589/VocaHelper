import { Definition, Vocabulary } from '@/types/vocabulary';

function HighlightedSentence({ sentence, word }: { sentence: string; word: string }) {
  const target = word.trim();
  if (!target) return <>{sentence}</>;
  const escaped = Array.from(target).map(char => '\\^$.*+?()[]{}|'.includes(char) ? '\\' + char : char).join('');
  const parts = sentence.split(new RegExp('(?<![A-Za-z])(' + escaped + ')(?![A-Za-z])', 'gi'));

  return <>{parts.map((part, index) =>
    index % 2 === 1
      ? <mark key={index} className="bg-transparent font-semibold text-blue-700 dark:text-blue-300">{part}</mark>
      : part
  )}</>;
}

function collectExamples(definitions: Definition[]) {
  const examples = new Map<string, { sentence: string; translation: string; meanings: string[] }>();
  definitions.forEach(def => {
    if (!Array.isArray(def.examples)) return;
    def.examples.forEach(example => {
      if (typeof example?.sentence !== 'string' || typeof example?.translation !== 'string') return;
      const sentence = example.sentence.trim();
      const translation = example.translation.trim();
      if (!sentence || !translation) return;
      const key = JSON.stringify([sentence, translation]);
      const meaning = [def.partOfSpeech, def.definition].filter(Boolean).join(' · ');
      const existing = examples.get(key);
      if (existing) {
        if (!existing.meanings.includes(meaning)) existing.meanings.push(meaning);
      } else {
        examples.set(key, { sentence, translation, meanings: [meaning] });
      }
    });
  });
  return Array.from(examples.values());
}

interface WordCardProps {
  word: Vocabulary;
  showDefinition: boolean;
  onMarkMemorized?: (word: Vocabulary) => void;
}

export default function WordCard({ word, showDefinition, onMarkMemorized }: WordCardProps) {
  const examples = showDefinition ? collectExamples(word.definitions) : [];

  const handleMarkMemorized = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onMarkMemorized) {
      onMarkMemorized(word);
    }
  };

  return (
    <div
      className="relative grid grid-rows-[96px_minmax(0,1fr)] gap-4 px-5 pb-6 pt-16 h-96 text-2xl transition-colors duration-300 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200"
      style={{ cursor: 'pointer' }}>
      {/* The word and meaning occupy independent fixed slots for every card. */}
      <div className="min-h-0 overflow-auto text-center" data-word-anchor>
        <span className="block font-bold text-3xl leading-10 break-words text-slate-900 dark:text-slate-100">
          {word.word}
        </span>
      </div>

      <div
        key={word.id}
        aria-hidden={!showDefinition}
        className={'min-h-0 overflow-y-auto overscroll-contain w-full text-center ' + (showDefinition ? 'visible' : 'invisible')}
        data-definition-slot>
        <div className="flex flex-col items-center gap-2 w-full max-w-md mx-auto">
          {word.definitions.map((def: Definition, index) => (
            <div key={index} className="flex flex-row items-baseline justify-center text-lg leading-7 text-center">
              {def.partOfSpeech && (
                <span className="shrink-0 inline-block bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-100 px-2 py-0.5 rounded text-xs mr-2">
                  {def.partOfSpeech}
                </span>
              )}
              <div className="break-words min-w-0">{def.definition}</div>
            </div>
          ))}
          {examples.length > 0 && (
            <div className="mt-3 w-full space-y-3 border-t border-slate-200 pt-3 text-left dark:border-slate-700">
              {examples.map(example => (
                <div key={JSON.stringify([example.sentence, example.translation])} className="space-y-1 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/70">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{example.meanings.join(' / ')}</p>
                  <p lang="en" className="break-words text-base leading-6 text-slate-900 dark:text-slate-100">
                    <HighlightedSentence sentence={example.sentence} word={word.word} />
                  </p>
                  <p lang="ko" className="break-words text-sm leading-5 text-slate-600 dark:text-slate-300">
                    {example.translation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <button
        type="button"
        aria-label={'외웠어요: ' + word.word}
        onClick={handleMarkMemorized}
        className="absolute top-4 right-4 inline-flex items-center gap-2 rounded-full border border-green-300 bg-white px-4 py-2 text-sm font-semibold text-green-800 shadow-sm transition-all hover:border-green-400 hover:bg-green-50 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 dark:border-green-700 dark:bg-gray-800 dark:text-green-300 dark:hover:bg-green-950/40">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true">
          <path d="m5 12 4 4L19 6" />
        </svg>
        <span>외웠어요</span>
      </button>
    </div>
  );
}
