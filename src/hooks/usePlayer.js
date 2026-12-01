import { useCallback, useEffect, useState } from 'react'

/**
 * Проигрыватель заранее просчитанных кадров.
 *
 * Алгоритмы не выполняются во время анимации: они один раз отдают массив кадров,
 * а этот хук просто переключает индекс кадра по таймеру. Поэтому пауза,
 * перемотка и переключение вкладок работают без «зависших» таймеров.
 */
export function usePlayer(frames, speed) {
  const [state, setState] = useState(() => ({ frames, index: 0, playing: false }))

  // Пришёл новый набор кадров — сбрасываем позицию во время рендера, без эффекта
  if (state.frames !== frames) {
    setState({ frames, index: 0, playing: false })
  }

  const fresh = state.frames === frames
  const index = fresh ? state.index : 0
  const playing = fresh ? state.playing : false

  const total = frames.length
  const last = Math.max(0, total - 1)

  useEffect(() => {
    if (!playing) return undefined
    const timer = setTimeout(() => {
      setState((current) => {
        if (current.index >= last) return { ...current, playing: false }
        return { ...current, index: current.index + 1 }
      })
    }, speed)
    return () => clearTimeout(timer)
  }, [playing, index, last, speed])

  const play = useCallback(() => {
    if (total <= 1) return
    setState((current) => ({
      ...current,
      index: current.index >= last ? 0 : current.index,
      playing: true,
    }))
  }, [total, last])

  const pause = useCallback(() => {
    setState((current) => ({ ...current, playing: false }))
  }, [])

  const toggle = useCallback(() => {
    setState((current) => {
      if (current.playing) return { ...current, playing: false }
      return { ...current, index: current.index >= last ? 0 : current.index, playing: true }
    })
  }, [last])

  const stepForward = useCallback(() => {
    setState((current) => ({ ...current, playing: false, index: Math.min(current.index + 1, last) }))
  }, [last])

  const stepBack = useCallback(() => {
    setState((current) => ({ ...current, playing: false, index: Math.max(current.index - 1, 0) }))
  }, [])

  const reset = useCallback(() => {
    setState((current) => ({ ...current, playing: false, index: 0 }))
  }, [])

  const seek = useCallback(
    (value) => {
      setState((current) => ({
        ...current,
        playing: false,
        index: Math.max(0, Math.min(value, last)),
      }))
    },
    [last],
  )

  return {
    index,
    total,
    last,
    playing,
    play,
    pause,
    toggle,
    stepForward,
    stepBack,
    reset,
    seek,
    frame: frames[Math.min(index, last)],
    atEnd: index >= last,
    atStart: index === 0,
  }
}
