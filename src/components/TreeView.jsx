import { useMemo, useState } from 'react'
import {
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipBack,
  SkipForward,
  Trash2,
} from 'lucide-react'
import {
  collectEdges,
  deleteNode,
  insertNode,
  layoutTree,
  pathToNode,
  presetBalanced,
  presetDegenerate,
  presetRandom,
  treeLevels,
} from '../algorithms/tree/bst'
import { TRAVERSALS } from '../algorithms/tree/traversal'
import { usePlayer } from '../hooks/usePlayer'
import OutputStrip from './OutputStrip'
import TreeStage, { TreeLegend } from './TreeStage'
import { Badge, NeonButton, Panel, PanelHeader, RangeControl, StatusBar, cx } from './ui'

const PRESETS = [
  { id: 'balanced', label: 'Сбалансированное', build: presetBalanced },
  { id: 'random', label: 'Случайное', build: presetRandom },
  { id: 'degenerate', label: 'Вырожденное (список)', build: presetDegenerate },
]

const SPEED_MIN = 60
const SPEED_MAX = 1200

const RANDOM_MIN = 1
const RANDOM_MAX = 99

export default function TreeView({ mode }) {
  const traversal = TRAVERSALS[mode]

  const [tree, setTree] = useState(() => presetBalanced())
  const [message, setMessage] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [speed, setSpeed] = useState(420)

  // Кадры обхода пересчитываются только при изменении дерева
  const frames = useMemo(() => traversal.build(tree), [traversal, tree])
  const player = usePlayer(frames, speed)
  const frame = player.frame

  const layout = useMemo(() => layoutTree(tree), [tree])
  const edges = useMemo(() => collectEdges(tree), [tree])
  const pathIds = useMemo(() => pathToNode(tree, selectedId), [tree, selectedId])
  const levels = useMemo(() => treeLevels(tree), [tree])

  // Добавляем случайное значение: подбираем то, которого ещё нет в дереве
  const handleAddRandom = () => {
    for (let attempt = 0; attempt < 50; attempt++) {
      const value = RANDOM_MIN + Math.floor(Math.random() * (RANDOM_MAX - RANDOM_MIN + 1))
      const result = insertNode(tree, value)

      if (result.ok) {
        setTree(result.tree)
        setSelectedId(null)
        setMessage({ tone: 'ok', text: `Добавлен узел ${value}` })
        return
      }
      if (result.reason === 'depth') {
        setMessage({ tone: 'error', text: 'Достигнута максимальная глубина (5 уровней)' })
        return
      }
      // reason === 'duplicate' — пробуем другое число
    }
    setMessage({ tone: 'error', text: 'Не удалось подобрать уникальное значение' })
  }

  const handlePreset = (preset) => {
    setTree(preset.build())
    setSelectedId(null)
    setMessage({ tone: 'ok', text: `Загружен пресет: ${preset.label.toLowerCase()}` })
  }

  const handleNodeClick = (id) => {
    setSelectedId((current) => (current === id ? null : id))
    setMessage(null)
  }

  const handleDelete = (id) => {
    const value = tree.nodes[id]?.value
    setTree(deleteNode(tree, id))
    setSelectedId(null)
    setMessage({ tone: 'ok', text: `Узел ${value} удалён` })
  }

  const handleClearHighlight = () => {
    player.reset()
    setSelectedId(null)
  }

  const selectedNode = selectedId !== null ? tree.nodes[selectedId] : null
  const selectedPath = pathIds.map((id) => tree.nodes[id]?.value)

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <Panel>
          <PanelHeader
            title={traversal.title}
            subtitle={traversal.short}
            right={
              <div className="flex flex-wrap justify-end gap-2">
                <Badge tone="slate">{tree.nodes.length} узлов</Badge>
                <Badge tone={levels >= 4 ? 'amber' : 'cyan'}>{levels} ур.</Badge>
              </div>
            }
          />

          <TreeStage
            tree={tree}
            layout={layout}
            edges={edges}
            visitedIds={frame.visited}
            currentId={frame.currentId}
            activeEdge={frame.activeEdge}
            pathIds={pathIds}
            onNodeClick={handleNodeClick}
          />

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

            <TreeLegend />
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel>
            <PanelHeader title="Дерево" subtitle="Максимум 5 уровней, дубликаты не добавляются" />

            <div className="flex flex-wrap gap-2">
              <NeonButton variant="primary" icon={Plus} onClick={handleAddRandom}>
                Добавить узел
              </NeonButton>
              {PRESETS.map((preset) => (
                <NeonButton key={preset.id} onClick={() => handlePreset(preset)}>
                  {preset.label}
                </NeonButton>
              ))}
            </div>

            {message && (
              <p
                className={cx(
                  'mt-3 text-xs',
                  message.tone === 'error' ? 'text-rose-400' : 'text-emerald-400',
                )}
              >
                {message.text}
              </p>
            )}

            {selectedNode && (
              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-400">Выбранный узел</span>
                    <NeonButton
                      variant="danger"
                      icon={Trash2}
                      className="px-2 py-1 text-xs"
                      onClick={() => handleDelete(selectedId)}
                    >
                      Удалить
                    </NeonButton>
                  </div>
                  <p className="font-mono text-sm text-amber-300">
                    Путь от корня: {selectedPath.join(' → ')}
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Узел {selectedNode.value} · глубина {selectedPath.length - 1}
                  </p>
                </div>
              </div>
            )}
          </Panel>

          <Panel>
            <PanelHeader title="Обход" />

            <div className="flex flex-wrap gap-2">
              <NeonButton variant="primary" icon={player.playing ? Pause : Play} onClick={player.toggle}>
                {player.playing ? 'Пауза' : 'Запустить обход'}
              </NeonButton>
              <NeonButton icon={SkipBack} onClick={player.stepBack} disabled={player.atStart && !player.playing}>
                Шаг назад
              </NeonButton>
              <NeonButton icon={SkipForward} onClick={player.stepForward} disabled={player.atEnd}>
                Шаг вперёд
              </NeonButton>
              <NeonButton variant="danger" icon={RotateCcw} onClick={handleClearHighlight}>
                Сбросить подсветку
              </NeonButton>
            </div>

            <div className="mt-5">
              <RangeControl
                label="Скорость (задержка кадра)"
                value={speed}
                min={SPEED_MIN}
                max={SPEED_MAX}
                step={20}
                display={`${speed} мс`}
                onChange={setSpeed}
              />
            </div>
          </Panel>
        </div>
      </div>

      <Panel>
        <OutputStrip tree={tree} frame={frame} traversal={traversal} />
      </Panel>
    </div>
  )
}
