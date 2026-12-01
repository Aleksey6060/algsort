/**
 * Пузырьковая сортировка (Bubble Sort).
 *
 * Функция не рисует ничего сама — она заранее просчитывает массив кадров
 * (снимков состояния), а интерфейс просто проигрывает их по таймеру
 * или по кнопке «Шаг вперёд». Так гарантированно работают пауза и перемотка.
 *
 * Формат кадра: { array, states, comparisons, swaps, description }
 * states[i] — состояние i-го элемента: 'idle' | 'compare' | 'swap' | 'pivot' | 'sorted'
 */
export function bubbleSortFrames(input) {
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

  for (let i = 0; i < n - 1; i++) {
    let swappedOnPass = false

    for (let j = 0; j < n - 1 - i; j++) {
      comparisons++

      const compareStates = idle()
      for (let k = n - i; k < n; k++) compareStates[k] = 'sorted'
      compareStates[j] = 'compare'
      compareStates[j + 1] = 'compare'
      push(compareStates, `Проход ${i + 1}: сравниваем ${a[j]} и ${a[j + 1]}`)

      if (a[j] > a[j + 1]) {
        const left = a[j]
        const right = a[j + 1]
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        swaps++

        const swapStates = idle()
        for (let k = n - i; k < n; k++) swapStates[k] = 'sorted'
        swapStates[j] = 'swap'
        swapStates[j + 1] = 'swap'
        push(swapStates, `${left} > ${right} — меняем местами`)

        swappedOnPass = true
      }
    }

    if (!swappedOnPass) {
      push(new Array(n).fill('sorted'), 'Обменов не было — массив уже отсортирован')
      return frames
    }
  }

  push(new Array(n).fill('sorted'), 'Массив отсортирован')
  return frames
}
