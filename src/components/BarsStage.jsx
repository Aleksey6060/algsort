import { cx } from './ui'

/**
 * Цветовые состояния столбцов.
 * idle — обычный, compare — сравнение, swap — обмен, pivot — опорный, sorted — на своём месте.
 */
const BAR_STATES = {
  idle: { bar: 'bg-cyan-500/25 border-cyan-400/30', text: 'text-cyan-200/70' },
  compare: {
    bar: 'bg-amber-400/85 border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.55)]',
    text: 'text-amber-100',
  },
  swap: {
    bar: 'bg-fuchsia-500/85 border-fuchsia-400 shadow-[0_0_18px_rgba(217,70,239,0.6)]',
    text: 'text-fuchsia-100',
  },
  pivot: {
    bar: 'bg-fuchsia-500 border-fuchsia-300 shadow-[0_0_20px_rgba(217,70,239,0.75)]',
    text: 'text-white',
  },
  sorted: {
    bar: 'bg-emerald-400/75 border-emerald-300 shadow-[0_0_14px_rgba(52,211,153,0.45)]',
    text: 'text-emerald-50',
  },
}

export default function BarsStage({ array, states }) {
  const max = Math.max(...array, 1)
  const count = array.length
  const valueSize = count <= 18 ? 'text-[11px]' : count <= 28 ? 'text-[9px]' : 'text-[7px]'

  return (
    <div className="relative h-[320px] rounded-xl border border-slate-800/70 bg-slate-950/70 px-3 pb-3 pt-9 sm:h-[420px]">
      <div className="flex h-full items-end gap-[2px] sm:gap-1">
        {array.map((value, index) => {
          const styles = BAR_STATES[states?.[index]] ?? BAR_STATES.idle
          return (
            <div key={index} className="relative h-full flex-1">
              <div
                className={cx(
                  'absolute inset-x-0 bottom-0 rounded-t-sm border transition-all duration-150',
                  styles.bar,
                )}
                style={{ height: `${Math.max(4, (value / max) * 100)}%` }}
              >
                <span
                  className={cx(
                    'absolute inset-x-0 -top-[17px] text-center font-mono font-medium',
                    valueSize,
                    styles.text,
                  )}
                >
                  {value}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
