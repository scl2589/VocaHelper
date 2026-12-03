'use client';

import { useEffect, useState } from 'react';

import Title from '@/components/Title';
import AddButton from '@/components/addButton';
import BookChapterSelector from '@/components/BookChapterSelector';
import MemorizeContent from './components/MemorizeContent';
import MemorizedWordList from './components/MemorizedWordList';

import { useVocabularyData } from './hooks/useVocabularyData';
import { useWordPlayback } from './hooks/useWordPlayback';
import { useWordModification } from './hooks/useWordModification';
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation';

export default function MemorizePage() {
  const [activeTab, setActiveTab] = useState<'study' | 'memorized'>('study');

  // Data management hooks
  const {
    setVocabularies,
    studyVocabularies,
    memorizedVocabularies,
    books,
    book,
    chapters,
    selectedChapters,
    setSelectedChapters,
    isShuffled,
    handleBookSelect,
    handleChapterToggle,
    shuffleVocabularies,
  } = useVocabularyData();

  // Word playback hooks
  const {
    order,
    showDefinition,
    setShowDefinition,
    isPronounced,
    isPlaying,
    currentWord,
    speechError,
    repetitionsPerWord,
    handleRepetitionChange,
    handleClickSpeaker,
    handleNavigation,
    handleClickPlay,
    resetPosition,
    prepareNextWord,
  } = useWordPlayback(studyVocabularies);

  // Word modification hooks
  const { handleSetMemorized, handleSetManyMemorized } = useWordModification(setVocabularies);

  // Setup keyboard navigation
  useKeyboardNavigation(activeTab === 'study' && studyVocabularies.length > 0, handleNavigation, handleClickPlay);

  // Stop playback when switching between learning and saved words.
  useEffect(() => {
    resetPosition();
  }, [activeTab, resetPosition]);

  useEffect(() => {
    setActiveTab('study');
    resetPosition();
  }, [selectedChapters, resetPosition]);

  return (
    <div className="@container min-h-screen bg-background px-4 py-6 md:px-8 md:py-10">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between w-full mb-6">
          <Title title="깜빡이 학습" />
          <AddButton path="/vocabulary/add" />
        </div>

        <BookChapterSelector
          books={books}
          book={book}
          chapters={chapters}
          selectedChapters={selectedChapters}
          handleBookSelect={handleBookSelect}
          handleChapterToggle={handleChapterToggle}
          onSelectionChange={setSelectedChapters}
        />

        <div role="tablist" aria-label="학습 목록" className="mt-6 grid grid-cols-2 rounded-xl border border-gray-200 bg-white p-1 dark:border-gray-700 dark:bg-gray-800">
          <button
            type="button"
            role="tab"
            id="study-tab"
            aria-selected={activeTab === 'study'}
            aria-controls="study-panel"
            onClick={() => setActiveTab('study')}
            className={`rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'study' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'}`}>
            학습할 단어
          </button>
          <button
            type="button"
            role="tab"
            id="memorized-tab"
            aria-selected={activeTab === 'memorized'}
            aria-controls="memorized-panel"
            onClick={() => setActiveTab('memorized')}
            className={`rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${activeTab === 'memorized' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'}`}>
            외운 단어 관리
          </button>
        </div>

        {speechError && activeTab === 'study' && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{speechError}</p>}
        <div className="mt-8">
          {activeTab === 'study' ? (
            <div role="tabpanel" id="study-panel" aria-labelledby="study-tab">
              <MemorizeContent
                currentVocabularies={studyVocabularies}
                hasSelectedChapters={selectedChapters.length > 0}
                order={order}
                isPlaying={isPlaying}
                isPronounced={isPronounced}
                isShuffled={isShuffled}
                showDefinition={showDefinition}
                currentWord={currentWord}
                repetitionsPerWord={repetitionsPerWord}
                onRepetitionChange={handleRepetitionChange}
                onShuffle={shuffleVocabularies}
                onPlay={handleClickPlay}
                onPronounce={handleClickSpeaker}
                onToggleDefinition={() => setShowDefinition(!showDefinition)}
                onMarkMemorized={(word) => {
                  prepareNextWord();
                  void handleSetMemorized(word, true).catch(() => undefined);
                }}
                onNavigation={handleNavigation}
              />
            </div>
          ) : (
            <div role="tabpanel" id="memorized-panel" aria-labelledby="memorized-tab">
              <MemorizedWordList
                words={memorizedVocabularies}
                hasSelectedChapters={selectedChapters.length > 0}
                onRestore={(words) => handleSetManyMemorized(words, false)}
                onRestoreAll={(words) => handleSetManyMemorized(words, false)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
