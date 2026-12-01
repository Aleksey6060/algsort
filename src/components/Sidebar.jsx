import { cx } from './ui'

export const TABS = [
  { id: 'bubble', group: 'Сортировка', label: 'Пузырьковая' },
  { id: 'quick', group: 'Сортировка', label: 'Быстрая' },
  { id: 'merge', group: 'Сортировка', label: 'Слиянием' },
  { id: 'dfs', group: 'Дерево', label: 'Обход в глубину' },
  { id: 'bfs', group: 'Дерево', label: 'Обход в ширину' },
]

export function AppHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/70 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto max-w-[1500px] px-4 py-3 sm:px-6">
        <h1 className="text-base font-semibold text-slate-100 sm:text-lg">Визуализация алгоритмов</h1>
        <p className="text-xs text-slate-400">Сортировки и обходы бинарного дерева поиска</p>
      </div>
    </header>
  )
}

export default function Sidebar({ active, onChange }) {
  const groups = ['Сортировка', 'Дерево']

  return (
    <nav className="lg:w-56 lg:shrink-0">
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-2 backdrop-blur lg:sticky lg:top-20">
        <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {groups.map((group, groupIndex) => (
            <div key={group} className="contents lg:block">
              <p
                className={cx(
                  'hidden px-2 pb-1.5 text-[10px] uppercase tracking-[0.2em] text-slate-500 lg:block',
                  groupIndex > 0 && 'pt-3',
                )}
              >
                {group}
              </p>
              {TABS.filter((tab) => tab.group === group).map((tab) => {
                const isActive = active === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChange(tab.id)}
                    className={cx(
                      'whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium text-left transition-colors duration-150 lg:mb-1 lg:w-full',
                      isActive
                        ? 'border-cyan-400/50 bg-cyan-400/10 text-cyan-200'
                        : 'border-transparent text-slate-400 hover:border-slate-700 hover:bg-slate-800/60 hover:text-slate-200',
                    )}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </nav>
  )
}
