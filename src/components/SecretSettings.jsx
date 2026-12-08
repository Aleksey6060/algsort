import { useEffect, useState } from 'react'
import appearance from '../appearance.json'

/**
 * Скрытая панель настроек: меняет акцентный цвет и скругление элементов.
 * Значения применяются через CSS-переменные (--accent-rgb, --radius) мгновенно.
 * Кнопка «Сохранить и запушить» коммитит src/appearance.json в GitHub,
 * после чего Netlify пересобирает сайт — и оформление становится общим.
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
const TOKEN_KEY = 'algsort-gh-token'

const DEFAULTS = { rgb: appearance.rgb, radius: appearance.radius }

// Параметры репозитория, куда сохраняется оформление
const OWNER = 'Aleksey6060'
const REPO = 'algsort'
const BRANCH = 'main'
const FILE_PATH = 'src/appearance.json'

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

function loadToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) ?? ''
  } catch {
    return ''
  }
}

// Кодируем строку в base64 (с поддержкой кириллицы)
function toBase64(text) {
  const bytes = new TextEncoder().encode(text)
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })
  return btoa(binary)
}

async function githubRequest(url, token, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
  return response
}

async function pushAppearance(token, message, settings) {
  const baseUrl = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`

  // Узнаём sha текущей версии файла (нужен для обновления)
  const readResponse = await githubRequest(`${baseUrl}?ref=${BRANCH}`, token)
  let sha = null
  if (readResponse.status === 200) {
    const data = await readResponse.json()
    sha = data.sha
  } else if (readResponse.status !== 404) {
    const detail = await readResponse.json().catch(() => ({}))
    throw new Error(`Не удалось прочитать файл (${readResponse.status})${detail.message ? `: ${detail.message}` : ''}`)
  }

  const body = {
    message,
    content: toBase64(`${JSON.stringify(settings, null, 2)}\n`),
    branch: BRANCH,
  }
  if (sha) body.sha = sha

  const writeResponse = await githubRequest(baseUrl, token, {
    method: 'PUT',
    body: JSON.stringify(body),
  })

  if (!writeResponse.ok) {
    const detail = await writeResponse.json().catch(() => ({}))
    throw new Error(`GitHub отклонил запрос (${writeResponse.status})${detail.message ? `: ${detail.message}` : ''}`)
  }
}

export default function SecretSettings() {
  const [open, setOpen] = useState(false)
  const [settings, setSettings] = useState(loadSettings)
  const [token, setToken] = useState(loadToken)
  const [message, setMessage] = useState('Обновить оформление')
  const [status, setStatus] = useState(null)
  const [busy, setBusy] = useState(false)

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

  // Токен храним только в браузере пользователя, в сборку он не попадает
  useEffect(() => {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    } catch {
      // игнорируем недоступность localStorage
    }
  }, [token])

  const handlePublish = async () => {
    if (!token.trim()) {
      setStatus({ tone: 'error', text: 'Сначала вставьте токен GitHub' })
      return
    }
    setBusy(true)
    setStatus({ tone: 'info', text: 'Отправляем изменения в GitHub…' })
    try {
      await pushAppearance(token.trim(), message.trim() || 'Обновить оформление', settings)
      setStatus({ tone: 'ok', text: 'Готово! Netlify пересоберёт сайт через ~1 минуту.' })
    } catch (error) {
      setStatus({ tone: 'error', text: error.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Настройки"
        onClick={() => setOpen((value) => !value)}
        className="fixed bottom-4 left-4 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-slate-700 bg-slate-900/85 text-sm font-semibold text-slate-400 backdrop-blur transition-colors hover:border-slate-500 hover:text-slate-200"
      >
        !
      </button>

      {open && (
        <div className="fixed bottom-16 left-4 z-40 max-h-[80vh] w-[300px] overflow-y-auto rounded-xl border border-slate-800 bg-slate-900/95 p-4 shadow-2xl backdrop-blur">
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

            <div className="border-t border-slate-800 pt-4">
              <p className="mb-2 text-xs text-slate-400">Сохранить на сайт</p>

              <input
                type="password"
                value={token}
                autoComplete="off"
                placeholder="Токен GitHub (вводится один раз)"
                onChange={(event) => setToken(event.target.value)}
                className="mb-2 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:border-slate-500 focus:outline-none"
              />

              <input
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Комментарий к коммиту"
                className="mb-2 w-full rounded-lg border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-600 focus:border-slate-500 focus:outline-none"
              />

              <button
                type="button"
                disabled={busy}
                onClick={handlePublish}
                className="w-full rounded-lg border border-emerald-500/50 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 transition-colors hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {busy ? 'Отправляем…' : 'Сохранить и запушить'}
              </button>

              {status && (
                <p
                  className={
                    status.tone === 'error'
                      ? 'mt-2 text-[11px] text-rose-400'
                      : status.tone === 'ok'
                        ? 'mt-2 text-[11px] text-emerald-400'
                        : 'mt-2 text-[11px] text-slate-400'
                  }
                >
                  {status.text}
                </p>
              )}

              <p className="mt-2 text-[10px] leading-relaxed text-slate-600">
                Токен хранится только в этом браузере. Нужен доступ «Contents: Read and write»
                к репозиторию {OWNER}/{REPO}.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
