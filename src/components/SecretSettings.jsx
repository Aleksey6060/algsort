import { useEffect, useState } from 'react'

/**
 * Скрытая панель настроек: меняет акцентный цвет и скругление элементов.
 * Значения хранятся в CSS-переменных (--accent-rgb, --radius) и подхватываются
 * всем интерфейсом мгновенно, без пересборки проекта.
 */

const ACCENTS = [
  { label: 'Циан', rgb: '34 211 238' },
  { label: 'Изумруд', rgb: '52 211 153' },
  { label: 'Фуксия', rgb: '217 70 239' },
  { label: 'Янтарь', rgb: '251 191 36' },
  { label: 'Фиолетовый', rgb: '167 139 250' },
  { label: 'Роза', rgb: '251 113 133' },
]

const RADIUS_MIN = 0
const RADIUS_MAX = 24

const STORAGE_KEY = 'algsort-appearance'
const DEFAULTS = { rgb: ACCENTS[0].rgb, radius: 12 }

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    const parsed = JSON.parse(raw)
    return {
      rgb: typeof parsed.rgb === 'string' ? parsed.rgb : DEFAULTS.rgb,
      radius: Number.isFinite(parsed.radius) ? parsed.radius : DEFAULTS.radius,
    }
  } catch {
    return DEFAULTS
  }
}

export default function SecretSettings() {
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState(loadSettings)

  // Применяем настройки ко всему интерфейсу через CSS-переменные
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent-rgb', settings.rgb)
    root.style.setProperty('--radius', `${settings.radius}px`)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // localStorage может быть недоступен — просто продолжаем без сохранения
    }
  }, [settings])

  return (
    <>
      <button
        type="button"
        aria-label="Настройки"
        onClick={() => setOpen((value) => !value)}
        className="fixed bottom-4 right-4 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900/85 text-sm font-semibold text-slate-400 backdrop-blur transition-colors hover:border-slate-500 hover:text-slate-200"
      >
        !
      </button>

      {open && (
        <div className="fixed bottom-16 right-4 z-40 w-[280px] rounded-xl border border-slate-800 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
          <div className="mb-4">
            <h2 className="text-sm font-semibold text-slate-100">Настройки</h2>
            <p className="mt-0.5 text-[11px] text-slate-500">Специально для Александра Львовича</p>
          </div>

          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs text-slate-400">Цвет кнопок</p>
              <div className="flex flex-wrap gap-2">
                {ACCENTS.map((accent) => {
                  const active = settings.rgb === accent.rgb
                  return (
                    <button
                      key={accent.label}
                      type="button"
                      title={accent.label}
                      aria-label={accent.label}
                      onClick={() => setSettings((prev) => ({ ...prev, rgb: accent.rgb }))}
                      className="h-7 w-7 rounded-full border transition-transform hover:scale-110"
                      style={{
                        backgroundColor: `rgb(${accent.rgb} / 0.85)`,
                        borderColor: active ? '#e2e8f0' : 'transparent',
                      }}
                    />
                  )
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-slate-400">Скругление элементов</span>
                <span className="font-mono text-slate-300">{settings.radius} px</span>
              </div>
              <input
                type="range"
                min={RADIUS_MIN}
                max={RADIUS_MAX}
                value={settings.radius}
                onChange={(event) =>
                  setSettings((prev) => ({ ...prev, radius: Number(event.target.value) }))
                }
              />
            </div>

            <button
              type="button"
              onClick={() => setSettings(DEFAULTS)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-700/60"
            >
              Сбросить
            </button>
          </div>
        </div>
      )}
    </>
  )
}
