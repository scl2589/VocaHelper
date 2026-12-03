interface NavigationButtonsProps {
  handleNavigation: (direction: 'prev' | 'next') => void;
}

export default function NavigationButtons({ handleNavigation }: NavigationButtonsProps) {
  return (
    <div className="flex w-full items-center justify-end">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="이전 단어"
          onClick={() => handleNavigation('prev')}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm transition-shadow hover:bg-gray-50 hover:shadow-md dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          type="button"
          aria-label="다음 단어"
          onClick={() => handleNavigation('next')}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 shadow-sm transition-shadow hover:bg-indigo-700 hover:shadow-md dark:bg-indigo-700 dark:hover:bg-indigo-600">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
