import { useState, useRef, useCallback, useEffect } from 'react';
import {
  bubbleSort,
  quickSort,
  mergeSort,
  type AnimationFrame,
  type BarState,
} from './sortingAlgorithms';

// ─── Types ─────────────────────────────────────────────────────

type Algorithm = 'bubble' | 'quick' | 'merge';

interface AlgorithmInfo {
  name: string;
  best: string;
  average: string;
  worst: string;
}

// ─── Constants ─────────────────────────────────────────────────

const ALGORITHMS: Record<Algorithm, AlgorithmInfo> = {
  bubble: {
    name: 'מיון בועות (Bubble Sort)',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
  },
  quick: {
    name: 'מיון מהיר (Quick Sort)',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
  },
  merge: {
    name: 'מיון מיזוג (Merge Sort)',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
  },
};

const BAR_COLORS: Record<BarState, string> = {
  default: 'bg-blue-500',
  comparing: 'bg-yellow-400',
  swapping: 'bg-red-500',
  sorted: 'bg-green-500',
};

const MIN_SIZE = 10;
const MAX_SIZE = 150;
const MIN_SPEED = 1;
const MAX_SPEED = 200;

// ─── Helpers ───────────────────────────────────────────────────

function generateArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
}

function getGenerator(algo: Algorithm, arr: number[]): Generator<AnimationFrame> {
  switch (algo) {
    case 'bubble':
      return bubbleSort(arr);
    case 'quick':
      return quickSort(arr);
    case 'merge':
      return mergeSort(arr);
  }
}

// ─── Component ─────────────────────────────────────────────────

export default function SortingVisualizer() {
  const [size, setSize] = useState(50);
  const [speed, setSpeed] = useState(50);
  const [algorithm, setAlgorithm] = useState<Algorithm>('bubble');
  const [array, setArray] = useState<number[]>(() => generateArray(50));
  const [colors, setColors] = useState<BarState[]>(() => Array(50).fill('default'));
  const [sorting, setSorting] = useState(false);

  const sortingRef = useRef(false);
  const cancelRef = useRef(false);
  const speedRef = useRef(speed);

  // Keep speedRef in sync so the animation loop picks up slider changes live
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const handleGenerateArray = useCallback(() => {
    if (sorting) return;
    const newArr = generateArray(size);
    setArray(newArr);
    setColors(Array(size).fill('default'));
  }, [size, sorting]);

  const handleSizeChange = useCallback(
    (newSize: number) => {
      if (sorting) return;
      setSize(newSize);
      const newArr = generateArray(newSize);
      setArray(newArr);
      setColors(Array(newSize).fill('default'));
    },
    [sorting],
  );

  const handleSort = useCallback(async () => {
    if (sortingRef.current) return;

    setSorting(true);
    sortingRef.current = true;
    cancelRef.current = false;

    const gen = getGenerator(algorithm, array);

    for (const frame of gen) {
      if (cancelRef.current) break;

      setArray(frame.array);
      setColors(frame.colors);

      // Wait according to current speed
      await new Promise((resolve) => setTimeout(resolve, MAX_SPEED - speedRef.current + MIN_SPEED));
    }

    // If we weren't cancelled, mark everything as sorted
    if (!cancelRef.current) {
      setColors(Array(array.length).fill('sorted'));
    }

    setSorting(false);
    sortingRef.current = false;
  }, [algorithm, array]);

  const handleStop = useCallback(() => {
    cancelRef.current = true;
  }, []);

  const info = ALGORITHMS[algorithm];

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center px-4 py-6 gap-6" dir="rtl">
      {/* Title */}
      <h1 className="text-3xl md:text-4xl font-bold text-center">
        ויזואליזציית אלגוריתמי מיון
      </h1>

      {/* Controls */}
      <div className="w-full max-w-4xl bg-gray-800 rounded-2xl p-5 flex flex-col gap-4">
        {/* Row 1: Algorithm + Buttons */}
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm font-medium">
            אלגוריתם:
            <select
              value={algorithm}
              onChange={(e) => !sorting && setAlgorithm(e.target.value as Algorithm)}
              disabled={sorting}
              className="bg-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {(Object.keys(ALGORITHMS) as Algorithm[]).map((key) => (
                <option key={key} value={key}>
                  {ALGORITHMS[key].name}
                </option>
              ))}
            </select>
          </label>

          <button
            onClick={handleGenerateArray}
            disabled={sorting}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors"
          >
            מערך חדש
          </button>

          {!sorting ? (
            <button
              onClick={handleSort}
              className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg text-sm transition-colors"
            >
              מיין
            </button>
          ) : (
            <button
              onClick={handleStop}
              className="bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-2 rounded-lg text-sm transition-colors"
            >
              עצור
            </button>
          )}
        </div>

        {/* Row 2: Sliders */}
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-sm flex-1 min-w-[200px]">
            <span className="whitespace-nowrap">גודל מערך: {size}</span>
            <input
              type="range"
              min={MIN_SIZE}
              max={MAX_SIZE}
              value={size}
              onChange={(e) => handleSizeChange(Number(e.target.value))}
              disabled={sorting}
              className="flex-1 accent-blue-500 disabled:opacity-50"
            />
          </label>

          <label className="flex items-center gap-2 text-sm flex-1 min-w-[200px]">
            <span className="whitespace-nowrap">מהירות: {speed}</span>
            <input
              type="range"
              min={MIN_SPEED}
              max={MAX_SPEED}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="flex-1 accent-blue-500"
            />
          </label>
        </div>
      </div>

      {/* Info Section */}
      <div className="w-full max-w-4xl bg-gray-800 rounded-2xl p-5">
        <h2 className="text-lg font-semibold mb-2">{info.name}</h2>
        <div className="flex flex-wrap gap-6 text-sm">
          <span>
            <span className="text-gray-400">מקרה טוב: </span>
            <span className="font-mono text-green-400">{info.best}</span>
          </span>
          <span>
            <span className="text-gray-400">מקרה ממוצע: </span>
            <span className="font-mono text-yellow-400">{info.average}</span>
          </span>
          <span>
            <span className="text-gray-400">מקרה גרוע: </span>
            <span className="font-mono text-red-400">{info.worst}</span>
          </span>
        </div>

        {/* Color legend */}
        <div className="flex flex-wrap gap-4 mt-3 text-xs">
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> ברירת מחדל
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-yellow-400 inline-block" /> השוואה
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-red-500 inline-block" /> החלפה
          </span>
          <span className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-green-500 inline-block" /> ממוין
          </span>
        </div>
      </div>

      {/* Bars */}
      <div className="w-full max-w-4xl bg-gray-800 rounded-2xl p-4 flex items-end justify-center gap-[1px] h-[400px]">
        {array.map((value, idx) => (
          <div
            key={idx}
            className={`${BAR_COLORS[colors[idx]]} rounded-t-sm transition-all duration-75`}
            style={{
              height: `${value}%`,
              flex: `1 1 ${100 / array.length}%`,
              maxWidth: '30px',
              minWidth: '2px',
            }}
          />
        ))}
      </div>
    </div>
  );
}
