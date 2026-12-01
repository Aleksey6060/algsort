import { cx } from './ui'

const EDGE_DEFAULT = '#1e293b'
const EDGE_PATH = '#fbbf24'
const EDGE_VISITED = '#065f46'

/**
 * Отрисовка BST в SVG.
 * Подсветка: current — циан (узел алгоритма), visited — изумруд (уже посещён),
 * path — янтарь (путь от корня до выбранного пользователем узла).
 */
export default function TreeStage({ tree, layout, edges, visitedIds, currentId, activeEdge, pathIds, onNodeClick }) {
  if (tree.root === null) {
    return (
      <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/60 px-4 text-center text-sm text-slate-500">
        Дерево пустое — добавьте узел или загрузите пресет
      </div>
    )
  }

  const visited = new Set(visitedIds)
  const pathSet = new Set(pathIds)
  const edgeKey = (a, b) => `${a}-${b}`
  const activeKey = activeEdge ? edgeKey(activeEdge[0], activeEdge[1]) : null

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800/70 bg-slate-950/60 p-1">
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="mx-auto block h-auto max-h-[440px] w-full"
        role="img"
        aria-label="Бинарное дерево поиска"
      >
        <defs>
          <filter id="nodeGlow" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {edges.map(([from, to]) => {
          const start = layout.points[from]
          const end = layout.points[to]
          const isActive = activeKey === edgeKey(from, to)
          const inPath = pathSet.has(from) && pathSet.has(to)
          const isVisited = visited.has(from) && visited.has(to)

          const stroke = isActive ? EDGE_PATH : inPath ? EDGE_PATH : isVisited ? EDGE_VISITED : EDGE_DEFAULT

          return (
            <line
              key={`${from}-${to}`}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke={stroke}
              strokeWidth={isActive ? 3 : inPath ? 2.5 : 2}
              strokeLinecap="round"
              opacity={inPath && !isActive ? 0.85 : 1}
            />
          )
        })}

        {tree.nodes.map((node) => {
          const point = layout.points[node.id]
          if (!point) return null

          const isCurrent = currentId === node.id
          const isVisited = visited.has(node.id)
          const inPath = pathSet.has(node.id)

          const stroke = isCurrent ? '#22d3ee' : isVisited ? '#34d399' : inPath ? '#fbbf24' : '#334155'
          const fill = isCurrent ? 'rgba(34,211,238,0.14)' : isVisited ? 'rgba(52,211,153,0.12)' : '#0b1220'
          const textFill = isCurrent ? '#e0f7ff' : isVisited ? '#d1fae5' : inPath ? '#fef3c7' : '#94a3b8'

          return (
            <g key={node.id} className="cursor-pointer" onClick={() => onNodeClick(node.id)}>
              <title>{`Узел ${node.value}. Клик — подсветить путь от корня`}</title>
              <circle
                cx={point.x}
                cy={point.y}
                r={layout.radius}
                fill={fill}
                stroke={stroke}
                strokeWidth={isCurrent ? 3 : 2}
                filter={isCurrent ? 'url(#nodeGlow)' : undefined}
              />
              <text
                x={point.x}
                y={point.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="14"
                fontWeight="600"
                fill={textFill}
                className="select-none font-mono"
              >
                {node.value}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function TreeLegend() {
  const items = [
    { label: 'Активный узел', className: 'border-cyan-400 bg-cyan-400/20' },
    { label: 'Посещён', className: 'border-emerald-400 bg-emerald-400/20' },
    { label: 'Путь от корня', className: 'border-amber-400 bg-amber-400/20' },
    { label: 'Обычный', className: 'border-slate-600 bg-slate-800' },
  ]
  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span className={cx('h-3 w-3 shrink-0 rounded-full border', item.className)} />
          <span className="text-xs text-slate-400">{item.label}</span>
        </div>
      ))}
    </div>
  )
}
