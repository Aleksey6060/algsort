import { useMemo, useState } from 'react'
import { Pause, Play, RotateCcw, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import { SORT_ALGORITHMS } from '../algorithms/sorting'
import { generateArray, shuffle } from '../algorithms/sorting/arrayGenerators'
import { usePlayer } from '../hooks/usePlayer'
import BarsStage from './BarsStage'
import { Badge, NeonButton, Panel, PanelHeader, RangeControl, StatCard, StatusBar } from './ui'

const SIZE_MIN = 8
const SIZE_MAX = 40
const SPEED_MIN = 20
const SPEED_MAX = 900

export default function SortingView({ algorithm }) {
  const algo = SORT_ALGORITHMS[algorithm]

  const [size, setSize] = useState(16)
  const [speed, setSpeed] = useState(260)
  const [source, setSource] = useState(() => generateArray(16))

  // Кадры пересчитываются только при смене массива — во время анимации алгоритм не выполняется
  const frames = useMemo(() => algo.run(source), [algo, source])
  const player = usePlayer(frames, speed)
  const frame = player.frame

  const applySize = (nextSize) => {
    setSize(nextSize)
    setSource(generateArray(nextSize))
  }

  const handleShuffle = () => setSource((current) => shuffle(current))

  return (
    <div className="space-y-5">
      <Panel>
        <PanelHeader
          title={algo.title}
          subtitle={`${algo.short} · элементов: ${source.length}`}
          right={
            <Badge tone={algo.complexity.stable === 'Стабильная' ? 'emerald' : 'amber'}>
              {algo.complexity.stable}
            </Badge>
          }
        />

        <BarsStage array={frame.array} states={frame.states} />

        <div className="mt-3 space-y-3">
          <StatusBar text={frame.description} />

          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap font-mono text-xs tabular-nums text-slate-500">
              Кадр {player.index + 1} / {player.total}
            </span>
            <input
              type="range"
              min={0}
              max={player.last}
              value={player.index}
              onChange={(event) => player.seek(Number(event.target.value))}
            />
          </div>
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <PanelHeader title="Управление" />

          <div className="flex flex-wrap gap-2">
            <NeonButton variant="primary" icon={player.playing ? Pause : Play} onClick={player.toggle}>
              {player.playing ? 'Пауза' : 'Старт'}
            </NeonButton>
            <NeonButton icon={SkipBack} onClick={player.stepBack} disabled={player.atStart && !player.playing}>
              Шаг назад
            </NeonButton>
            <NeonButton icon={SkipForward} onClick={player.stepForward} disabled={player.atEnd}>
              Шаг вперёд
            </NeonButton>
            <NeonButton icon={Shuffle} onClick={handleShuffle}>
              Перемешать
            </NeonButton>
            <NeonButton variant="danger" icon={RotateCcw} onClick={player.reset}>
              Сброс
            </NeonButton>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <RangeControl
              label="Размер массива"
              value={size}
              min={SIZE_MIN}
              max={SIZE_MAX}
              display={`${source.length} эл.`}
              onChange={applySize}
            />
            <RangeControl
              label="Скорость (задержка кадра)"
              value={speed}
              min={SPEED_MIN}
              max={SPEED_MAX}
              step={10}
              display={`${speed} мс`}
              onChange={setSpeed}
            />
          </div>
        </Panel>

        <Panel>
          <PanelHeader title="Показатели" />

          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Сравнения" value={frame.comparisons} accent="amber" />
            <StatCard label="Перестановки" value={frame.swaps} accent="fuchsia" />
          </div>
        </Panel>
      </div>
    </div>
  )
}
