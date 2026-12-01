/**
 * Сортировка слиянием (Merge Sort), рекурсивная схема сверху вниз.
 * Возвращает массив кадров для пошагового проигрывания в интерфейсе.
 */
export function mergeSortFrames(input) {
  const a = [...input]
  const n = a.length
  const frames = []

  if (n === 0) return frames

  let comparisons = 0
  let swaps = 0

  const idle = () => new Array(n).fill('idle')
  const push = (states, description) => {
    frames.push({ array: [...a], states, comparisons, swaps, description })
  }

  push(idle(), 'Начальное состояние массива')

  function merge(lo, mid, hi) {
    const left = a.slice(lo, mid + 1)
    const right = a.slice(mid + 1, hi + 1)

    let i = 0
    let j = 0
    let k = lo

    while (i < left.length && j < right.length) {
      comparisons++

      const compareStates = idle()
      compareStates[lo + i] = 'compare'
      compareStates[mid + 1 + j] = 'compare'
      compareStates[k] = 'pivot'
      push(compareStates, `Сравниваем ${left[i]} (левая часть) и ${right[j]} (правая часть)`)

      if (left[i] <= right[j]) {
        a[k] = left[i]
        i++
      } else {
        a[k] = right[j]
        j++
      }
      swaps++

      const writeStates = idle()
      writeStates[k] = 'swap'
      push(writeStates, `Записываем ${a[k]} на позицию ${k}`)

      k++
    }

    while (i < left.length) {
      a[k] = left[i]
      i++
      swaps++
      const states = idle()
      states[k] = 'swap'
      push(states, `Переносим остаток левой части: ${a[k]} → позиция ${k}`)
      k++
    }

    while (j < right.length) {
      a[k] = right[j]
      j++
      swaps++
      const states = idle()
      states[k] = 'swap'
      push(states, `Переносим остаток правой части: ${a[k]} → позиция ${k}`)
      k++
    }
  }

  function sort(lo, hi) {
    if (lo >= hi) return
    const mid = Math.floor((lo + hi) / 2)
    sort(lo, mid)
    sort(mid + 1, hi)
    merge(lo, mid, hi)
  }

  sort(0, n - 1)

  push(new Array(n).fill('sorted'), 'Массив отсортирован')
  return frames
}
