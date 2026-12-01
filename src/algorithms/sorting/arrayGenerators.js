// Генерация стартовых данных и перемешивание для раздела «Сортировки»

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

/** Перемешивание Фишера — Йетса */
export function shuffle(values) {
  const a = [...values]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(0, i)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Случайный массив из size элементов */
export function generateArray(size) {
  return Array.from({ length: size }, () => randInt(5, 99))
}
