import { useState } from 'react';
import { Chapter } from '@/types/chapter';

interface Props {
  chapters: Chapter[];
  onSelectionChange: (ids: string[]) => void;
}

export default function ChapterSelectionActions({ chapters, onSelectionChange }: Props) {
  const [startId, setStartId] = useState('');
  const [endId, setEndId] = useState('');
  const start = chapters.some(chapter => chapter.id === startId) ? startId : chapters[0]?.id ?? '';
  const end = chapters.some(chapter => chapter.id === endId) ? endId : chapters.at(-1)?.id ?? '';
  if (!chapters.length) return null;

  const selectRange = () => {
    const first = chapters.findIndex(chapter => chapter.id === start);
    const last = chapters.findIndex(chapter => chapter.id === end);
    onSelectionChange(chapters.slice(Math.min(first, last), Math.max(first, last) + 1).map(chapter => chapter.id));
  };
  const selectClass = 'min-w-0 w-full rounded-lg border border-gray-300 bg-white px-2 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-white';

  return (
    <div className="my-4 space-y-3">
      <div className="flex gap-4 text-sm text-blue-600 dark:text-blue-300">
        <button type="button" onClick={() => onSelectionChange(chapters.map(chapter => chapter.id))}>전체 선택</button>
        <button type="button" onClick={() => onSelectionChange([])}>선택 해제</button>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 text-xs">시작 챕터
          <select className={selectClass} value={start} onChange={event => setStartId(event.target.value)}>
            {chapters.map(chapter => <option key={chapter.id} value={chapter.id}>{chapter.name}</option>)}
          </select>
        </label>
        <span className="pb-2" aria-hidden="true">~</span>
        <label className="min-w-0 flex-1 text-xs">끝 챕터
          <select className={selectClass} value={end} onChange={event => setEndId(event.target.value)}>
            {chapters.map(chapter => <option key={chapter.id} value={chapter.id}>{chapter.name}</option>)}
          </select>
        </label>
        <button type="button" onClick={selectRange} className="rounded-lg bg-blue-600 px-3 py-2 text-sm text-white">범위 선택</button>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">시작부터 끝까지의 챕터로 선택을 바꿉니다.</p>
    </div>
  );
}
