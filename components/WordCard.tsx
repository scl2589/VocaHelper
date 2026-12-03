import { Definition, Vocabulary } from '@/types/vocabulary';

interface WordCardProps {
  word: Vocabulary;
  showDefinition: boolean;
  onMarkMemorized?: (word: Vocabulary) => void;
}

export default function WordCard({ word, showDefinition, onMarkMemorized }: WordCardProps) {
  const handleMarkMemorized = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onMarkMemorized) {
      onMarkMemorized(word);
    }
  };

  return (
    <div
      className={`relative grid grid-rows-[96px_minmax(0,1fr)] gap-4 px-5 pb-6 pt-16 h-96 text-2xl transition-colors duration-300 ${
        'bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200'
      }`}
      style={{ cursor: 'pointer' }}>
      {/* The word and meaning occupy independent fixed slots for every card. */}
      <div className="min-h-0 overflow-auto text-center" data-word-anchor>
        <span
          className={`block font-bold text-3xl leading-10 break-words ${'text-slate-900 dark:text-slate-100'}`}>
          {word.word}
        </span>
      </div>

      <div
        key={word.id}
        aria-hidden={!showDefinition}
        className={`min-h-0 overflow-y-auto overscroll-contain w-full text-center ${showDefinition ? 'visible' : 'invisible'}`}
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
        </div>
      </div>

      <button
        type="button"
        aria-label={`외웠어요: ${word.word}`}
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
