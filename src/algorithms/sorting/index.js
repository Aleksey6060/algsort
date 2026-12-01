import { bubbleSortFrames } from './bubbleSort'
import { mergeSortFrames } from './mergeSort'
import { quickSortFrames } from './quickSort'

/**
 * Каталог алгоритмов сортировки: метаданные для интерфейса + функция генерации кадров.
 * UI обращается только к этому объекту, поэтому добавление нового алгоритма
 * не требует правок в компонентах.
 */
export const SORT_ALGORITHMS = {
  bubble: {
    id: 'bubble',
    title: 'Пузырьковая сортировка',
    short: 'Bubble Sort',
    idea: 'Многократные проходы по массиву: соседние элементы сравниваются и меняются местами, если стоят не по порядку. На каждом проходе максимальный элемент «всплывает» в конец неотсортированной части.',
    complexity: {
      best: 'O(n)',
      average: 'O(n²)',
      worst: 'O(n²)',
      memory: 'O(1)',
      stable: 'Стабильная',
    },
    run: bubbleSortFrames,
  },
  quick: {
    id: 'quick',
    title: 'Быстрая сортировка',
    short: 'Quick Sort',
    idea: 'Выбирается опорный элемент (Pivot). Массив разбивается на элементы меньше и больше опорного, после чего рекурсивно сортируются обе части. Опорный элемент сразу встаёт на своё итоговое место.',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n²)',
      memory: 'O(log n)',
      stable: 'Нестабильная',
    },
    run: quickSortFrames,
  },
  merge: {
    id: 'merge',
    title: 'Сортировка слиянием',
    short: 'Merge Sort',
    idea: 'Массив рекурсивно делится пополам до отдельных элементов, затем соседние части сливаются в отсортированные последовательности. Всегда работает за O(n log n), но требует дополнительной памяти.',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      memory: 'O(n)',
      stable: 'Стабильная',
    },
    run: mergeSortFrames,
  },
}

export const SORT_ORDER = ['bubble', 'quick', 'merge']
