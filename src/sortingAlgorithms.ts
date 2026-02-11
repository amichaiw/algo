// Each algorithm is a generator that yields animation frames.
// A frame describes which indices to highlight and the current array state.

export type BarState = 'default' | 'comparing' | 'swapping' | 'sorted';

export interface AnimationFrame {
  array: number[];
  colors: BarState[];
}

// ─── Bubble Sort ───────────────────────────────────────────────

export function* bubbleSort(input: number[]): Generator<AnimationFrame> {
  const arr = [...input];
  const n = arr.length;
  const colors: BarState[] = Array(n).fill('default');

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      // Highlight the two bars being compared
      colors[j] = 'comparing';
      colors[j + 1] = 'comparing';
      yield { array: [...arr], colors: [...colors] };

      if (arr[j] > arr[j + 1]) {
        // Mark as swapping
        colors[j] = 'swapping';
        colors[j + 1] = 'swapping';
        yield { array: [...arr], colors: [...colors] };

        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        yield { array: [...arr], colors: [...colors] };
      }

      colors[j] = 'default';
      colors[j + 1] = 'default';
    }
    // The last unsorted element is now in its final position
    colors[n - i - 1] = 'sorted';
    yield { array: [...arr], colors: [...colors] };
  }

  colors[0] = 'sorted';
  yield { array: [...arr], colors: [...colors] };
}

// ─── Quick Sort ────────────────────────────────────────────────

export function* quickSort(input: number[]): Generator<AnimationFrame> {
  const arr = [...input];
  const n = arr.length;
  const colors: BarState[] = Array(n).fill('default');

  yield* quickSortHelper(arr, 0, n - 1, colors);

  // Mark all as sorted at the end
  for (let i = 0; i < n; i++) {
    colors[i] = 'sorted';
  }
  yield { array: [...arr], colors: [...colors] };
}

function* quickSortHelper(
  arr: number[],
  low: number,
  high: number,
  colors: BarState[],
): Generator<AnimationFrame> {
  if (low >= high) {
    if (low >= 0 && low < arr.length) {
      colors[low] = 'sorted';
      yield { array: [...arr], colors: [...colors] };
    }
    return;
  }

  const pivotIndex = yield* partition(arr, low, high, colors);
  colors[pivotIndex] = 'sorted';
  yield { array: [...arr], colors: [...colors] };

  yield* quickSortHelper(arr, low, pivotIndex - 1, colors);
  yield* quickSortHelper(arr, pivotIndex + 1, high, colors);
}

function* partition(
  arr: number[],
  low: number,
  high: number,
  colors: BarState[],
): Generator<AnimationFrame, number> {
  const pivot = arr[high];
  // Highlight pivot
  colors[high] = 'comparing';
  yield { array: [...arr], colors: [...colors] };

  let i = low - 1;

  for (let j = low; j < high; j++) {
    colors[j] = 'comparing';
    yield { array: [...arr], colors: [...colors] };

    if (arr[j] <= pivot) {
      i++;
      colors[i] = 'swapping';
      colors[j] = 'swapping';
      yield { array: [...arr], colors: [...colors] };

      [arr[i], arr[j]] = [arr[j], arr[i]];
      yield { array: [...arr], colors: [...colors] };

      colors[i] = 'default';
    }
    colors[j] = 'default';
  }

  // Place pivot in its correct position
  colors[i + 1] = 'swapping';
  colors[high] = 'swapping';
  yield { array: [...arr], colors: [...colors] };

  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  yield { array: [...arr], colors: [...colors] };

  // Reset colors for the range
  for (let k = low; k <= high; k++) {
    if (colors[k] !== 'sorted') {
      colors[k] = 'default';
    }
  }

  return i + 1;
}

// ─── Merge Sort ────────────────────────────────────────────────

export function* mergeSort(input: number[]): Generator<AnimationFrame> {
  const arr = [...input];
  const n = arr.length;
  const colors: BarState[] = Array(n).fill('default');

  yield* mergeSortHelper(arr, 0, n - 1, colors);

  // Mark all sorted
  for (let i = 0; i < n; i++) {
    colors[i] = 'sorted';
  }
  yield { array: [...arr], colors: [...colors] };
}

function* mergeSortHelper(
  arr: number[],
  left: number,
  right: number,
  colors: BarState[],
): Generator<AnimationFrame> {
  if (left >= right) return;

  const mid = Math.floor((left + right) / 2);
  yield* mergeSortHelper(arr, left, mid, colors);
  yield* mergeSortHelper(arr, mid + 1, right, colors);
  yield* merge(arr, left, mid, right, colors);
}

function* merge(
  arr: number[],
  left: number,
  mid: number,
  right: number,
  colors: BarState[],
): Generator<AnimationFrame> {
  const leftArr = arr.slice(left, mid + 1);
  const rightArr = arr.slice(mid + 1, right + 1);

  let i = 0;
  let j = 0;
  let k = left;

  while (i < leftArr.length && j < rightArr.length) {
    // Highlight the two elements being compared
    colors[left + i] = 'comparing';
    colors[mid + 1 + j] = 'comparing';
    yield { array: [...arr], colors: [...colors] };

    if (leftArr[i] <= rightArr[j]) {
      colors[k] = 'swapping';
      arr[k] = leftArr[i];
      yield { array: [...arr], colors: [...colors] };
      i++;
    } else {
      colors[k] = 'swapping';
      arr[k] = rightArr[j];
      yield { array: [...arr], colors: [...colors] };
      j++;
    }
    colors[k] = 'default';
    k++;
    // Reset compare highlights
    for (let x = left; x <= right; x++) {
      if (colors[x] !== 'sorted') colors[x] = 'default';
    }
  }

  while (i < leftArr.length) {
    colors[k] = 'swapping';
    arr[k] = leftArr[i];
    yield { array: [...arr], colors: [...colors] };
    colors[k] = 'default';
    i++;
    k++;
  }

  while (j < rightArr.length) {
    colors[k] = 'swapping';
    arr[k] = rightArr[j];
    yield { array: [...arr], colors: [...colors] };
    colors[k] = 'default';
    j++;
    k++;
  }
}
