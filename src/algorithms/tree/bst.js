/**
 * Бинарное дерево поиска (BST) в неизменяемом виде.
 *
 * Структура дерева: { nodes: [{ id, value, left, right }], root: id | null }
 * id узла совпадает с его индексом в массиве nodes, поэтому доступ к узлу — O(1).
 * Все операции возвращают новое дерево, что удобно для состояния React.
 */

// Максимальная глубина (уровней = MAX_DEPTH + 1), чтобы дерево помещалось на экран
export const MAX_DEPTH = 4

export const EMPTY_TREE = { nodes: [], root: null }

const cloneNodes = (tree) => tree.nodes.map((node) => ({ ...node }))

const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

/**
 * Вставка значения в BST.
 * Возвращает { tree, ok, reason } — reason при отказе: 'duplicate' | 'depth'.
 */
export function insertNode(tree, value, maxDepth = MAX_DEPTH) {
  const nodes = cloneNodes(tree)

  if (tree.root === null) {
    nodes.push({ id: 0, value, left: null, right: null })
    return { tree: { nodes, root: 0 }, ok: true }
  }

  let current = tree.root
  let depth = 0

  for (;;) {
    const node = nodes[current]

    if (value === node.value) return { tree, ok: false, reason: 'duplicate' }

    const direction = value < node.value ? 'left' : 'right'

    if (node[direction] === null) {
      if (depth + 1 > maxDepth) return { tree, ok: false, reason: 'depth' }
      const id = nodes.length
      nodes.push({ id, value, left: null, right: null })
      node[direction] = id
      return { tree: { nodes, root: tree.root }, ok: true }
    }

    current = node[direction]
    depth++
  }
}

/** Последовательная вставка списка значений (неудачные вставки пропускаются) */
export function treeFromValues(values, maxDepth = MAX_DEPTH) {
  let tree = EMPTY_TREE
  for (const value of values) {
    const result = insertNode(tree, value, maxDepth)
    if (result.ok) tree = result.tree
  }
  return tree
}

/** Удаляет узел, возвращает узел-замену (или null) */
function removeAt(nodes, id) {
  const node = nodes[id]

  if (node.left === null && node.right === null) return null
  if (node.left === null) return node.right
  if (node.right === null) return node.left

  // Два потомка: ищем минимальный узел в правом поддереве
  let successorParent = id
  let successor = node.right
  while (nodes[successor].left !== null) {
    successorParent = successor
    successor = nodes[successor].left
  }

  node.value = nodes[successor].value

  if (successorParent === id) nodes[successorParent].right = nodes[successor].right
  else nodes[successorParent].left = nodes[successor].right

  return id
}

/** Перенумерация узлов после удаления, чтобы id снова совпадали с индексами */
function reindex(nodes, root) {
  if (root === null) return EMPTY_TREE

  const result = { nodes: [], root: null }

  const walk = (id) => {
    const node = nodes[id]
    const newId = result.nodes.length
    const entry = { id: newId, value: node.value, left: null, right: null }
    result.nodes.push(entry)

    if (node.left !== null) entry.left = walk(node.left)
    if (node.right !== null) entry.right = walk(node.right)
    return newId
  }

  result.root = walk(root)
  return result
}

/** Удаление узла по id */
export function deleteNode(tree, id) {
  if (tree.root === null) return tree

  const nodes = cloneNodes(tree)
  let root = tree.root

  if (root === id) {
    root = removeAt(nodes, id)
  } else {
    const target = nodes[id]
    let current = root
    while (current !== null) {
      const node = nodes[current]
      if (node.left === id) {
        node.left = removeAt(nodes, id)
        break
      }
      if (node.right === id) {
        node.right = removeAt(nodes, id)
        break
      }
      current = node.value > target.value ? node.left : node.right
    }
  }

  return reindex(nodes, root)
}

/** Путь от корня до узла (массив id, включая сам узел) */
export function pathToNode(tree, id) {
  if (tree.root === null || id === null) return []

  const path = []
  const walk = (current) => {
    if (current === null) return false
    path.push(current)
    if (current === id) return true
    const node = tree.nodes[current]
    if (walk(node.left)) return true
    if (walk(node.right)) return true
    path.pop()
    return false
  }

  walk(tree.root)
  return path
}

/** Высота дерева в уровнях (пустое дерево — 0, один узел — 1) */
export function treeLevels(tree) {
  if (tree.root === null) return 0

  const memo = new Map()
  const depth = (id) => {
    if (id === null) return 0
    if (memo.has(id)) return memo.get(id)
    const node = tree.nodes[id]
    const value = 1 + Math.max(depth(node.left), depth(node.right))
    memo.set(id, value)
    return value
  }

  return depth(tree.root)
}

/** Список рёбер дерева: [[parentId, childId], ...] */
export function collectEdges(tree) {
  const edges = []
  tree.nodes.forEach((node) => {
    if (node.left !== null) edges.push([node.id, node.left])
    if (node.right !== null) edges.push([node.id, node.right])
  })
  return edges
}

/**
 * Раскладка дерева в координаты SVG.
 * X определяется порядковым номером узла в симметричном обходе,
 * Y — глубиной узла. Так дерево никогда не «наезжает» само на себя.
 */
export function layoutTree(tree, options = {}) {
  const { hGap = 68, vGap = 86, padding = 52, radius = 22 } = options

  const order = {}
  const depths = {}
  let counter = 0

  const walk = (id, depth) => {
    if (id === null) return
    const node = tree.nodes[id]
    depths[id] = depth
    walk(node.left, depth + 1)
    order[id] = counter++
    walk(node.right, depth + 1)
  }
  walk(tree.root, 0)

  const count = counter
  const maxDepth = Object.values(depths).reduce((max, d) => Math.max(max, d), 0)

  const points = {}
  for (let id = 0; id < tree.nodes.length; id++) {
    if (!(id in order)) continue
    points[id] = {
      x: padding + order[id] * hGap,
      y: padding + depths[id] * vGap,
    }
  }

  const width = count === 0 ? padding * 2 : padding * 2 + (count - 1) * hGap
  const height = padding * 2 + maxDepth * vGap

  return { width, height, points, radius, maxDepth, count }
}

/* ------------------------------- Пресеты ------------------------------- */

/** Сбалансированное дерево: значения вставлены в порядке медиан */
export function presetBalanced() {
  return treeFromValues([50, 25, 75, 12, 37, 62, 87])
}

/** Случайное дерево из 7 уникальных значений */
export function presetRandom() {
  const values = []
  while (values.length < 7) {
    const value = randInt(10, 99)
    if (!values.includes(value)) values.push(value)
  }
  return treeFromValues(values)
}

/** Вырожденное дерево — «список»: значения вставляются по возрастанию */
export function presetDegenerate() {
  return treeFromValues([10, 20, 30, 40, 50])
}
