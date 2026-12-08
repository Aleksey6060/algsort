import { useMemo, useRef } from 'react'

/**
 * Радужный круг для выбора цвета.
 * Угол = оттенок (hue), расстояние от центра = насыщенность (saturation).
 * Работает и мышью, и пальцем (pointer events + touch-action: none).
 */

const WHEEL_GRADIENT =
  'conic-gradient(from 0deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)'
const WHITE_OVERLAY = 'radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%)'

// HSV → «r g b» (значение value всегда 1 — цвет получается ярким)
function hsvToRgbTriplet(hue, sat, value) {
  const c = value * sat
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = value - c

  let r = 0
  let g = 0
  let b = 0
  if (hue < 60) [r, g, b] = [c, x, 0]
  else if (hue < 120) [r, g, b] = [x, c, 0]
  else if (hue < 180) [r, g, b] = [0, c, x]
  else if (hue < 240) [r, g, b] = [0, x, c]
  else if (hue < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]

  return [r, g, b].map((channel) => Math.round((channel + m) * 255)).join(' ')
}

// «r g b» → { hue, sat }
function rgbTripletToHsv(rgb) {
  const [r, g, b] = rgb.split(/\s+/).map((part) => Number(part) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min

  let hue = 0
  if (delta !== 0) {
    if (max === r) hue = 60 * (((g - b) / delta) % 6)
    else if (max === g) hue = 60 * ((b - r) / delta + 2)
    else hue = 60 * ((r - g) / delta + 4)
  }
  if (hue < 0) hue += 360

  const sat = max === 0 ? 0 : delta / max
  return { hue, sat }
}

export default function ColorWheel({ value, onChange, size = 140 }) {
  const ref = useRef(null)
  const draggingRef = useRef(false)

  const { hue, sat } = useMemo(() => rgbTripletToHsv(value), [value])

  const radius = size / 2
  const angle = (hue * Math.PI) / 180
  const cursorX = radius + sat * radius * Math.sin(angle)
  const cursorY = radius - sat * radius * Math.cos(angle)

  const updateFromEvent = (event) => {
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const inner = rect.width / 2
    const dx = event.clientX - (rect.left + inner)
    const dy = event.clientY - (rect.top + inner)
    const dist = Math.hypot(dx, dy)

    let nextHue = (Math.atan2(dx, -dy) * 180) / Math.PI
    if (nextHue < 0) nextHue += 360
    const nextSat = Math.min(dist / inner, 1)

    onChange(hsvToRgbTriplet(nextHue, nextSat, 1))
  }

  const handlePointerDown = (event) => {
    draggingRef.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    updateFromEvent(event)
  }

  const handlePointerMove = (event) => {
    if (!draggingRef.current) return
    updateFromEvent(event)
  }

  const handlePointerUp = (event) => {
    draggingRef.current = false
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  return (
    <div
      ref={ref}
      role="slider"
      aria-label="Выбор цвета"
      tabIndex={0}
      className="relative touch-none select-none rounded-full border border-slate-700"
      style={{ width: size, height: size, background: WHEEL_GRADIENT }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{ background: WHITE_OVERLAY }}
      />
      <span
        className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
        style={{ left: cursorX, top: cursorY, backgroundColor: `rgb(${value})` }}
      />
    </div>
  )
}
