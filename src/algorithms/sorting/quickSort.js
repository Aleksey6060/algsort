/**
 * Быстрая сортировка (Quick Sort) со схемой разбиения Ломуто.
 * Опорный элемент — последний в текущем диапазоне.
 * Возвращает массив кадров для пошагового проигрывания в интерфейсе.
 */
export function quickSortFrames(input) {
  const a = [...input]
  const n = a.length
  const frames = []

  if (n === 0) return frames

  let comparisons = 0
  let swaps = 0

  // Индексы элементов, окончательно вставших на своё место
  const settled = new Set()

  const idle = () => new Array(n).fill('idle')
  const baseStates = () => {
    const states = idle()
    settled.forEach((index) => {
      states[index] = 'sorted'
    })
    return states
  }
  const push = (states, description) => {
    frames.push({ array: [...a], states, comparisons, swaps, description })
  }

  push(idle(), 'Начальное состояние массива')

  function partition(lo, hi) {
    const pivot = a[hi]

    const pivotStates = baseStates()
    pivotStates[hi] = 'pivot'
    push(pivotStates, `Опорный элемент (Pivot) = ${pivot}, позиция ${hi}`)

    let i = lo

    for (let j = lo; j < hi; j++) {
      comparisons++

      const compareStates = baseStates()
      compareStates[hi] = 'pivot'
      compareStates[j] = 'compare'
      push(compareStates, `Сравниваем ${a[j]} с опорным ${pivot}`)

      if (a[j] < pivot) {
        if (i !== j) {
          const moved = a[j]
          ;[a[i], a[j]] = [a[j], a[i]]
          swaps++

          const swapStates = baseStates()
          swapStates[hi] = 'pivot'
          swapStates[i] = 'swap'
          swapStates[j] = 'swap'
          push(swapStates, `${moved} < ${pivot} — переносим в левую часть (обмен ${i} и ${j})`)
        } else {
          const keepStates = baseStates()
          keepStates[hi] = 'pivot'
          keepStates[i] = 'swap'
          push(keepStates, `${a[i]} < ${pivot} — элемент уже в левой части`)
        }
        i++
      } else {
        const skipStates = baseStates()
        skipStates[hi] = 'pivot'
        skipStates[j] = 'compare'
        push(skipStates, `${a[j]} ≥ ${pivot} — оставляем справа`)
      }
    }

    if (i !== hi) {
      ;[a[i], a[hi]] = [a[hi], a[i]]
      swaps++
    }
    settled.add(i)

    const doneStates = baseStates()
    doneStates[i] = 'sorted'
    push(doneStates, `Опорный элемент ${pivot} встал на свою позицию ${i}`)

    return i
  }

  function sort(lo, hi) {
    if (lo > hi) return
    if (lo === hi) {
      settled.add(lo)
      const states = baseStates()
      states[lo] = 'sorted'
      push(states, `Диапазон из одного элемента (${a[lo]}) уже на месте`)
      return
    }
    const pivotIndex = partition(lo, hi)
    sort(lo, pivotIndex - 1)
    sort(pivotIndex + 1, hi)
  }

  sort(0, n - 1)

  push(new Array(n).fill('sorted'), 'Массив отсортирован')
  return frames
}
