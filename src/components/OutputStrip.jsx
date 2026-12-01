import { cx } from './ui'

/**
 * Живой вывод обхода: карточки посещённых узлов + состояние очереди (BFS)
 * или стека вызовов (DFS).
 */
export default function OutputStrip({ tree, frame, traversal }) {
  const values = frame.visited.map((id) => tree.nodes[id]?.value)
  const isStack = traversal.id === 'dfs'
  const items = isStack ? [...frame.structure].reverse() : frame.structure
  const total = tree.nodes.length

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Результат обхода</span>
          <span className="font-mono text-xs tabular-nums text-emerald-300">
            {values.length} / {total}
          </span>
        </div>
        <div className="flex min-h-[58px] flex-wrap content-start gap-2 rounded-xl border border-slate-800/70 bg-slate-950/60 p-2.5">
          {values.length === 0 && <span className="text-xs text-slate-600">Пока ничего не посещено</span>}
          {values.map((value, index) => (
            <span
              key={`${index}-${value}`}
              className="animate-pop-in rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 font-mono text-sm font-semibold text-emerald-200"
            >
              {value}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-[11px] uppercase tracking-[0.18em] text-slate-500">
          {traversal.structureLabel}
        </div>
        <div className="flex min-h-[58px] flex-wrap content-start items-center gap-2 rounded-xl border border-slate-800/70 bg-slate-950/60 p-2.5">
          {items.length === 0 && <span className="text-xs text-slate-600">Пусто</span>}
          {items.map((id, index) => (
            <span
              key={`${id}-${index}`}
              className={cx(
                'rounded-lg border px-2.5 py-1 font-mono text-sm',
                index === 0
                  ? isStack
                    ? 'border-amber-400/60 bg-amber-400/10 text-amber-200'
                    : 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200'
                  : 'border-slate-700 bg-slate-800/60 text-slate-300',
              )}
            >
              {tree.nodes[id]?.value}
            </span>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-slate-600">
          {isStack ? 'Первый элемент — вершина стека' : 'Первый элемент — следующий на обработку'}
        </p>
      </div>
    </div>
  )
}
