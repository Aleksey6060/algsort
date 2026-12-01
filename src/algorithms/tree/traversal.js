/**
 * Обходы бинарного дерева с генерацией кадров.
 *
 * Кадр обхода:
 *   {
 *     visited: number[],            // id посещённых узлов в порядке обхода
 *     currentId: number | null,     // узел, на котором сейчас находится алгоритм
 *     structure: number[],          // состояние очереди (BFS) или стека вызовов (DFS)
 *     activeEdge: [number, number] | null, // подсвечиваемое ребро
 *     description: string,
 *   }
 */

const EMPTY_FRAME = {
  visited: [],
  currentId: null,
  structure: [],
  activeEdge: null,
  description: 'Дерево пустое — добавьте узлы, чтобы запустить обход',
}

/** Обход в глубину, симметричный (In-order): левое → узел → правое */
export function inorderFrames(tree) {
  if (tree.root === null) return [EMPTY_FRAME]

  const frames = []
  const nodes = tree.nodes
  const visited = []
  const stack = []
  const value = (id) => nodes[id].value

  const push = (extra) => {
    frames.push({
      visited: [...visited],
      structure: [...stack],
      currentId: null,
      activeEdge: null,
      ...extra,
    })
  }

  push({ description: 'Старт обхода IN-ORDER: правило «левое поддерево → узел → правое поддерево»' })

  const walk = (id, parentId) => {
    if (id === null) return

    stack.push(id)
    push({
      currentId: id,
      activeEdge: parentId !== null ? [parentId, id] : null,
      description: `Заходим в узел ${value(id)} — рекурсивно уходим в левое поддерево`,
    })

    walk(nodes[id].left, id)

    visited.push(id)
    push({ currentId: id, description: `Посещаем узел ${value(id)} — добавляем в результат` })

    walk(nodes[id].right, id)

    stack.pop()
    push({ currentId: id, description: `Выходим из узла ${value(id)} — стек вызовов сокращается` })
  }

  walk(tree.root, null)

  push({ description: `Обход завершён. Порядок: ${visited.map(value).join(' → ')}` })
  return frames
}

/** Обход в ширину, по уровням */
export function bfsFrames(tree) {
  if (tree.root === null) return [EMPTY_FRAME]

  const frames = []
  const nodes = tree.nodes
  const visited = []
  const queue = []
  const value = (id) => nodes[id].value

  const push = (extra) => {
    frames.push({
      visited: [...visited],
      structure: [...queue],
      currentId: null,
      activeEdge: null,
      ...extra,
    })
  }

  queue.push(tree.root)
  push({ currentId: tree.root, description: `Помещаем корень ${value(tree.root)} в очередь` })

  while (queue.length > 0) {
    const id = queue.shift()
    push({ currentId: id, description: `Извлекаем из очереди узел ${value(id)}` })

    visited.push(id)
    push({ currentId: id, description: `Посещаем узел ${value(id)}` })

    const node = nodes[id]

    if (node.left !== null) {
      queue.push(node.left)
      push({
        currentId: node.left,
        activeEdge: [id, node.left],
        description: `Добавляем в очередь левого потомка: ${value(node.left)}`,
      })
    }

    if (node.right !== null) {
      queue.push(node.right)
      push({
        currentId: node.right,
        activeEdge: [id, node.right],
        description: `Добавляем в очередь правого потомка: ${value(node.right)}`,
      })
    }
  }

  push({ description: `Обход завершён. Порядок: ${visited.map(value).join(' → ')}` })
  return frames
}

export const TRAVERSALS = {
  dfs: {
    id: 'dfs',
    title: 'Обход в глубину',
    short: 'DFS · In-order',
    structureLabel: 'Стек вызовов (Call Stack)',
    idea: 'Рекурсивный спуск: сначала полностью обходится левое поддерево, затем посещается сам узел, затем правое поддерево. Для BST даёт отсортированную последовательность.',
    build: inorderFrames,
  },
  bfs: {
    id: 'bfs',
    title: 'Обход в ширину',
    short: 'BFS · по уровням',
    structureLabel: 'Очередь (Queue)',
    idea: 'Узлы посещаются уровень за уровнем. Используется очередь: корень попадает в неё первым, затем поочерёдно добавляются потомки уже посещённых узлов.',
    build: bfsFrames,
  },
}

export const TRAVERSAL_ORDER = ['dfs', 'bfs']
