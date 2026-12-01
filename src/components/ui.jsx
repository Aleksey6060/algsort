/* Небольшой набор визуальных примитивов, чтобы экраны оставались «читаемыми» */

export const cx = (...parts) => parts.filter(Boolean).join(' ')

export function Panel({ children, className = '' }) {
  return (
    <section
      className={cx(
        'rounded-2xl border border-slate-800 bg-slate-900/80 p-4 backdrop-blur sm:p-5',
        className,
      )}
    >
      {children}
    </section>
  )
}

export function PanelHeader({ title, subtitle, right }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-sm font-semibold text-slate-100 sm:text-base">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{subtitle}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  )
}

export function Badge({ children, tone = 'cyan', className = '' }) {
  const tones = {
    cyan: 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300',
    emerald: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
    amber: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    slate: 'border-slate-700 bg-slate-800/60 text-slate-300',
  }
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

const BUTTON_VARIANTS = {
  primary:
    'border-cyan-400/50 bg-cyan-400/10 text-cyan-200 hover:border-cyan-300 hover:bg-cyan-400/20',
  neutral: 'border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-600 hover:bg-slate-700/60',
  amber: 'border-amber-400/50 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20 hover:border-amber-300',
  danger: 'border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20 hover:border-rose-400',
}

export function NeonButton({ children, icon: Icon, variant = 'neutral', className = '', ...rest }) {
  return (
    <button
      type="button"
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-all duration-150',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/40',
        'disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none',
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={16} className="shrink-0" />}
      {children}
    </button>
  )
}

const STAT_ACCENTS = {
  cyan: 'border-cyan-400/25 bg-cyan-400/5 text-cyan-300',
  amber: 'border-amber-400/25 bg-amber-400/5 text-amber-300',
  fuchsia: 'border-fuchsia-400/25 bg-fuchsia-400/5 text-fuchsia-300',
  emerald: 'border-emerald-400/25 bg-emerald-400/5 text-emerald-300',
}

export function StatCard({ label, value, accent = 'cyan' }) {
  return (
    <div className={cx('rounded-xl border p-3', STAT_ACCENTS[accent])}>
      <div className="truncate text-[11px] uppercase tracking-wider opacity-80">{label}</div>
      <div className="mt-1 font-mono text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  )
}

export function RangeControl({ label, value, min, max, step = 1, display, onChange }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono text-cyan-300">{display ?? value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

export function StatusBar({ text }) {
  return (
    <div className="flex min-h-[44px] items-center rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2">
      <span className="font-mono text-xs leading-relaxed text-slate-300 sm:text-[13px]">{text}</span>
    </div>
  )
}
