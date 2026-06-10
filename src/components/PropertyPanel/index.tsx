import { useState } from 'react';
import {
  Type,
  Crop,
  Palette,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Clock,
  Film,
  Filter,
  Pencil,
  Check,
  X,
  Trash,
  Settings,
} from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import type { Caption } from '@/types';
import { cn } from '@/lib/utils';

interface PanelSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function PanelSection({ title, icon, children, defaultOpen = true }: PanelSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-slate-700">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-800/50 transition-colors"
      >
        <div className="flex items-center gap-2 text-slate-200">
          {icon}
          <span className="text-sm font-medium">{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {isOpen && <div className="px-4 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

function CaptionEditor({ caption }: { caption: Caption }) {
  const { updateCaption, deleteCaption, frames } = useEditorStore();
  const maxFrame = Math.max(0, frames.length - 1);

  return (
    <div className="bg-slate-800/50 rounded-lg p-3 space-y-2 border border-slate-700">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">字幕内容</span>
        <button
          onClick={() => deleteCaption(caption.id)}
          className="p-1 hover:bg-slate-700 text-slate-400 hover:text-orange-400 rounded transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <input
        type="text"
        value={caption.text}
        onChange={(e) => updateCaption(caption.id, { text: e.target.value })}
        className="w-full px-2 py-1.5 bg-slate-900 border border-slate-600 rounded text-sm text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
        placeholder="输入字幕内容"
      />

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400 block mb-1">字体大小</label>
          <input
            type="number"
            value={caption.fontSize}
            onChange={(e) => updateCaption(caption.id, { fontSize: Number(e.target.value) })}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
            min={8}
            max={200}
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">对齐</label>
          <select
            value={caption.align}
            onChange={(e) =>
              updateCaption(caption.id, { align: e.target.value as 'left' | 'center' | 'right' })
            }
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
          >
            <option value="left">左对齐</option>
            <option value="center">居中</option>
            <option value="right">右对齐</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400 block mb-1">X 位置</label>
          <input
            type="number"
            value={caption.x}
            onChange={(e) => updateCaption(caption.id, { x: Number(e.target.value) })}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">Y 位置</label>
          <input
            type="number"
            value={caption.y}
            onChange={(e) => updateCaption(caption.id, { y: Number(e.target.value) })}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400 block mb-1">文字颜色</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={caption.color}
              onChange={(e) => updateCaption(caption.id, { color: e.target.value })}
              className="w-8 h-8 rounded border border-slate-600 cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={caption.color}
              onChange={(e) => updateCaption(caption.id, { color: e.target.value })}
              className="flex-1 px-2 py-1 bg-slate-900 border border-slate-600 rounded text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-400 block mb-1">描边颜色</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={caption.strokeColor}
              onChange={(e) => updateCaption(caption.id, { strokeColor: e.target.value })}
              className="w-8 h-8 rounded border border-slate-600 cursor-pointer bg-transparent"
            />
            <input
              type="text"
              value={caption.strokeColor}
              onChange={(e) => updateCaption(caption.id, { strokeColor: e.target.value })}
              className="flex-1 px-2 py-1 bg-slate-900 border border-slate-600 rounded text-xs text-white focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="text-xs text-slate-400 block mb-1">
          帧范围: {caption.frameRange[0] + 1} - {caption.frameRange[1] + 1}
        </label>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={maxFrame}
            value={caption.frameRange[0]}
            onChange={(e) =>
              updateCaption(caption.id, {
                frameRange: [Number(e.target.value), Math.max(Number(e.target.value), caption.frameRange[1])],
              })
            }
            className="flex-1 h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-violet-500"
          />
          <input
            type="range"
            min={0}
            max={maxFrame}
            value={caption.frameRange[1]}
            onChange={(e) =>
              updateCaption(caption.id, {
                frameRange: [Math.min(caption.frameRange[0], Number(e.target.value)), Number(e.target.value)],
              })
            }
            className="flex-1 h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-cyan-500"
          />
        </div>
      </div>
    </div>
  );
}

function SceneManager() {
  const {
    scenes,
    frames,
    selectedSceneId,
    sceneFilterEnabled,
    isDetectingScenes,
    sceneDetectionProgress,
    sceneThreshold,
    runSceneDetection,
    setSelectedSceneId,
    setSceneFilterEnabled,
    setSceneThreshold,
    updateSceneLabel,
    clearScenes,
    deleteSceneFrames,
    setSceneFramesDelay,
    setCurrentFrameIndex,
    setSelectedFrameIndex,
  } = useEditorStore();

  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [editingLabel, setEditingLabel] = useState('');
  const [sceneDelay, setSceneDelay] = useState(100);

  const selectedScene = scenes.find((s) => s.id === selectedSceneId);

  const handleRunDetection = async () => {
    await runSceneDetection();
  };

  const handleStartEdit = (id: string, currentLabel: string) => {
    setEditingSceneId(id);
    setEditingLabel(currentLabel);
  };

  const handleSaveLabel = (id: string) => {
    if (editingLabel.trim()) {
      updateSceneLabel(id, editingLabel.trim());
    }
    setEditingSceneId(null);
  };

  const handleJumpToScene = (scene: typeof scenes[0]) => {
    setSelectedSceneId(scene.id);
    setCurrentFrameIndex(scene.startFrameIndex);
    setSelectedFrameIndex(scene.startFrameIndex);
  };

  const handleDeleteScene = (sceneId: string) => {
    if (confirm('确定删除该场景的所有帧？')) {
      deleteSceneFrames(sceneId);
    }
  };

  return (
    <PanelSection
      title="场景检测"
      icon={<Film className="w-4 h-4 text-violet-400" />}
      defaultOpen={true}
    >
      <div className="space-y-3">
        {isDetectingScenes ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">检测中...</span>
            <span className="text-xs text-violet-400 font-mono">{sceneDetectionProgress}%</span>
          </div>
            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 transition-all duration-200"
                style={{ width: `${sceneDetectionProgress}%` }}
              />
            </div>
          </div>
        ) : scenes.length === 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-slate-500">自动分析帧间视觉相似度，识别场景切换</p>
            <button
              onClick={handleRunDetection}
              disabled={frames.length < 2}
              className="w-full flex items-center justify-center gap-1.5 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
            >
              <Film className="w-4 h-4" />
              开始场景检测
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">检测阈值</span>
                <span className="text-xs text-slate-300 font-mono">{sceneThreshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.8}
                step={0.05}
                value={sceneThreshold}
                onChange={(e) => setSceneThreshold(Number(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-violet-500"
              />
              <p className="text-[10px] text-slate-500">阈值越低越敏感，检测到的场景越多</p>
              <div className="flex gap-2">
                <button
                  onClick={handleRunDetection}
                  disabled={frames.length < 2}
                  className="flex-1 flex items-center justify-center gap-1 py-1.5 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 text-xs rounded-lg transition-colors"
                >
                  <Settings className="w-3 h-3" />
                  重新检测
                </button>
                <button
                  onClick={clearScenes}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 bg-slate-700 hover:bg-slate-600 text-slate-400 hover:text-orange-400 text-xs rounded-lg transition-colors"
                  title="清除场景"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sceneFilterEnabled}
                  onChange={(e) => setSceneFilterEnabled(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-600 text-violet-600 focus:ring-violet-500 bg-slate-900"
                />
                <span className="text-sm text-slate-300 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5" />
                  仅显示选中场景
                </span>
              </label>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto -mx-1 px-1">
              {scenes.map((scene) => {
                const frameCount = scene.endFrameIndex - scene.startFrameIndex + 1;
                const isSelected = scene.id === selectedSceneId;
                const isEditing = editingSceneId === scene.id;

                return (
                  <div
                    key={scene.id}
                    className={cn(
                      'p-2 rounded-lg border transition-all cursor-pointer',
                      isSelected
                        ? 'bg-violet-600/20 border-violet-500/50'
                        : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-700/50',
                    )}
                    onClick={() => handleJumpToScene(scene)}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: scene.dominantColor }}
                      />
                      {isEditing ? (
                        <div className="flex-1 flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editingLabel}
                            onChange={(e) => setEditingLabel(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveLabel(scene.id);
                              if (e.key === 'Escape') setEditingSceneId(null);
                            }}
                            autoFocus
                            className="flex-1 px-1.5 py-0.5 bg-slate-900 border border-slate-600 rounded text-xs text-white focus:outline-none focus:border-violet-500"
                          />
                          <button
                            onClick={() => handleSaveLabel(scene.id)}
                            className="p-0.5 hover:bg-slate-600 text-emerald-400 rounded"
                          >
                            <Check className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => setEditingSceneId(null)}
                            className="p-0.5 hover:bg-slate-600 text-slate-400 rounded"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                          <span className="flex-1 text-xs font-medium text-slate-200 truncate">
                            {scene.label}
                          </span>
                        )}
                      {!isEditing && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEdit(scene.id, scene.label);
                          }}
                          className="p-0.5 hover:bg-slate-700 text-slate-400 hover:text-violet-400 rounded transition-colors opacity-0 group-hover:opacity-100"
                          title="重命名"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-slate-400 font-mono">
                        {scene.startFrameIndex + 1}-{scene.endFrameIndex + 1}
                      </span>
                      <span className="text-slate-500">{frameCount} 帧</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedScene && (
              <div className="pt-2 border-t border-slate-700 space-y-2">
                <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">场景帧时长</span>
                <span className="text-xs text-slate-300 font-mono">{sceneDelay}ms</span>
              </div>
              <input
                type="range"
                min="10"
                max="5000"
                step="10"
                value={sceneDelay}
                onChange={(e) => setSceneDelay(Number(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-violet-500"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => setSceneFramesDelay(selectedScene.id, sceneDelay)}
                  className="flex-1 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs rounded-lg transition-colors"
                >
                  应用时长
                </button>
                <button
                  onClick={() => handleDeleteScene(selectedScene.id)}
                  className="flex items-center justify-center gap-1 py-1.5 px-2 bg-slate-700 hover:bg-red-600 text-slate-400 hover:text-red-400 text-xs rounded-lg transition-colors"
                  title="删除场景帧"
                >
                  <Trash className="w-3 h-3" />
                </button>
              </div>
              </div>
            )}
          </>
        )}
      </div>
    </PanelSection>
  );
}

export default function PropertyPanel() {
  const {
    captions,
    addCaption,
    crop,
    setCrop,
    exportConfig,
    setExportConfig,
    frames,
    canvasWidth,
    canvasHeight,
    setAllFrameDelays,
  } = useEditorStore();

  const [globalDelay, setGlobalDelay] = useState(100);

  return (
    <div className="w-80 bg-slate-900/50 border-l border-slate-700 flex flex-col flex-shrink-0 overflow-y-auto">
      <div className="p-3 border-b border-slate-700">
        <h3 className="text-sm font-semibold text-slate-200">属性设置</h3>
      </div>

      <SceneManager />

      <PanelSection
        title="全局帧时长"
        icon={<Clock className="w-4 h-4 text-cyan-400" />}
        defaultOpen={true}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs text-slate-400">统一设置时长</label>
            <span className="text-xs text-slate-300 font-mono">{globalDelay}ms</span>
          </div>
          <input
            type="range"
            min="10"
            max="5000"
            step="10"
            value={globalDelay}
            onChange={(e) => setGlobalDelay(Number(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-violet-500"
          />
          <button
            onClick={() => setAllFrameDelays(globalDelay)}
            disabled={frames.length === 0}
            className="w-full py-1.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
          >
            应用到所有帧
          </button>
        </div>
      </PanelSection>

      <PanelSection
        title="字幕"
        icon={<Type className="w-4 h-4 text-violet-400" />}
        defaultOpen={true}
      >
        <button
          onClick={() => addCaption()}
          disabled={frames.length === 0}
          className="w-full flex items-center justify-center gap-1.5 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-slate-200 rounded-lg text-sm font-medium transition-colors mb-2"
        >
          <Plus className="w-4 h-4" />
          添加字幕
        </button>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {captions.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-4">暂无字幕</p>
          ) : (
            captions.map((caption) => (
              <CaptionEditor key={caption.id} caption={caption} />
            ))
          )}
        </div>
      </PanelSection>

      <PanelSection
        title="裁切"
        icon={<Crop className="w-4 h-4 text-orange-400" />}
        defaultOpen={false}
      >
        <div className="space-y-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={crop.enabled}
              onChange={(e) => setCrop({ enabled: e.target.checked })}
              className="w-4 h-4 rounded border-slate-600 text-violet-600 focus:ring-violet-500 bg-slate-900"
            />
            <span className="text-sm text-slate-300">启用裁切</span>
          </label>

          <div className={cn('space-y-2', !crop.enabled && 'opacity-50 pointer-events-none')}>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400 block mb-1">X 起点</label>
                <input
                  type="number"
                  value={crop.x}
                  onChange={(e) => setCrop({ x: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={0}
                  max={canvasWidth}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Y 起点</label>
                <input
                  type="number"
                  value={crop.y}
                  onChange={(e) => setCrop({ y: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={0}
                  max={canvasHeight}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-slate-400 block mb-1">宽度</label>
                <input
                  type="number"
                  value={crop.width}
                  onChange={(e) => setCrop({ width: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={1}
                  max={canvasWidth}
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">高度</label>
                <input
                  type="number"
                  value={crop.height}
                  onChange={(e) => setCrop({ height: Number(e.target.value) })}
                  className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                  min={1}
                  max={canvasHeight}
                />
              </div>
            </div>
            <button
              onClick={() =>
                setCrop({
                  x: 0,
                  y: 0,
                  width: canvasWidth,
                  height: canvasHeight,
                })
              }
              className="w-full py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs rounded transition-colors"
            >
              重置为画布尺寸
            </button>
          </div>
        </div>
      </PanelSection>

      <PanelSection
        title="调色板优化"
        icon={<Palette className="w-4 h-4 text-emerald-400" />}
        defaultOpen={true}
      >
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400">颜色数量</label>
              <span className="text-xs text-slate-300 font-mono">{exportConfig.colors}</span>
            </div>
            <input
              type="range"
              min={2}
              max={256}
              step={1}
              value={exportConfig.colors}
              onChange={(e) => setExportConfig({ colors: Number(e.target.value) })}
              className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
            <p className="text-xs text-slate-500 mt-1">颜色越少文件越小</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400">质量</label>
              <span className="text-xs text-slate-300 font-mono">{exportConfig.quality}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={100}
              step={1}
              value={exportConfig.quality}
              onChange={(e) => setExportConfig({ quality: Number(e.target.value) })}
              className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={exportConfig.dither}
              onChange={(e) => setExportConfig({ dither: e.target.checked })}
              className="w-4 h-4 rounded border-slate-600 text-emerald-600 focus:ring-emerald-500 bg-slate-900"
            />
            <span className="text-sm text-slate-300">启用抖动 (提升画质)</span>
          </label>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-slate-400">输出帧率 (FPS)</label>
              <span className="text-xs text-slate-300 font-mono">{exportConfig.fps}</span>
            </div>
            <input
              type="range"
              min={1}
              max={60}
              step={1}
              value={exportConfig.fps}
              onChange={(e) => setExportConfig({ fps: Number(e.target.value) })}
              className="w-full h-1 bg-slate-700 rounded-full appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-slate-400 block mb-1">输出宽度</label>
              <input
                type="number"
                value={exportConfig.width || canvasWidth}
                onChange={(e) => setExportConfig({ width: Number(e.target.value) })}
                className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                min={1}
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">输出高度</label>
              <input
                type="number"
                value={exportConfig.height || canvasHeight}
                onChange={(e) => setExportConfig({ height: Number(e.target.value) })}
                className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-sm text-white focus:outline-none focus:border-violet-500"
                min={1}
              />
            </div>
          </div>
        </div>
      </PanelSection>
    </div>
  );
}
