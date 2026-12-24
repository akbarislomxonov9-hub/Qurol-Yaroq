import {
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  Flame,
  History,
  Layers,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Wrench,
} from 'lucide-react';
import {
  ENV_LABELS,
  FINISH_LABELS,
  type CameraPresetId,
  type EnvironmentId,
  type FinishId,
  type FireMode,
  type WeaponSpec,
} from '../data/weapons';

import type { SimPhase } from './ArmoryViewport';

export type DockTab = 'action' | 'parts' | 'visual';

const SIM_PHASE_LABELS: Record<SimPhase, string> = {
  idle: 'Tayyor',
  countdown: 'Hisob va sirena',
  drop: 'Parashyutda tushish',
  flash: 'Chaqnash va nurlanish',
  shockwave: 'Olov shari va zarba to‘lqini',
  cloud: 'Qo‘ziqorin buluti',
  aftermath: 'Kuygan krater va tutun',
};

interface ControlDockProps {
  weapon: WeaponSpec;
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: DockTab;
  onChangeTab: (tab: DockTab) => void;
  // Weapon state
  ammo: number;
  chambered: boolean;
  slideLockedOpen: boolean;
  barrelHeat: number;
  debrisCount: number;
  onClearDebris: () => void;
  fireMode: FireMode;
  onChangeFireMode: (mode: FireMode) => void;
  freeTestMode: boolean;
  onToggleFreeTest: () => void;
  onFireDown: () => void;
  onFireUp: () => void;
  onReload: () => void;
  onRackBolt: () => void;
  scopeActive: boolean;
  onToggleScope: () => void;
  onOpenHistory: () => void;
  // Atomic sim
  simActive: boolean;
  simPhase: SimPhase;
  simTimeSec: number;
  onTriggerNuclearSim: () => void;
  onResetNuclearSim: () => void;
  // Exploded & parts
  explodeAmount: number;
  onChangeExplode: (v: number) => void;
  removedParts: string[];
  onTogglePartRemoved: (partId: string) => void;
  onStripAllRemovable: () => void;
  onReassembleAll: () => void;
  selectedPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  // Visuals
  finish: FinishId;
  onChangeFinish: (f: FinishId) => void;
  environment: EnvironmentId;
  onChangeEnvironment: (e: EnvironmentId) => void;
  onCameraPreset: (p: CameraPresetId) => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
}

const FINISH_IDS: FinishId[] = ['standard', 'chrome', 'tactical', 'gold', 'xray'];
const ENV_IDS: EnvironmentId[] = ['studio', 'range', 'desert'];
const CAM_PRESETS: Array<{ id: CameraPresetId; label: string }> = [
  { id: 'perspective', label: '3D ko‘rinish' },
  { id: 'side', label: 'Yon tomon' },
  { id: 'top', label: 'Tepadan' },
  { id: 'front', label: 'Old tomon' },
];

export function ControlDock({
  weapon,
  collapsed,
  onToggleCollapse,
  activeTab,
  onChangeTab,
  ammo,
  chambered,
  slideLockedOpen,
  barrelHeat,
  debrisCount,
  onClearDebris,
  fireMode,
  onChangeFireMode,
  freeTestMode,
  onToggleFreeTest,
  onFireDown,
  onFireUp,
  onReload,
  onRackBolt,
  scopeActive,
  onToggleScope,
  onOpenHistory,
  simActive,
  simPhase,
  simTimeSec,
  onTriggerNuclearSim,
  onResetNuclearSim,
  explodeAmount,
  onChangeExplode,
  removedParts,
  onTogglePartRemoved,
  onStripAllRemovable,
  onReassembleAll,
  selectedPartId,
  onSelectPart,
  finish,
  onChangeFinish,
  environment,
  onChangeEnvironment,
  onCameraPreset,
  audioEnabled,
  onToggleAudio,
}: ControlDockProps) {
  const isAtomic = Boolean(weapon.isAtomic);
  const magRemoved = weapon.parts.some(
    (p) => p.isMagazine && removedParts.includes(p.id)
  );
  const installedCount = weapon.parts.length - removedParts.length;

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-30 w-[min(940px,94vw)] transition-transform duration-200 ease-out ${
        collapsed ? 'bottom-3 translate-y-[calc(100%-34px)]' : 'bottom-4 translate-y-0'
      }`}
    >
      {/* Top tab bar + collapse trigger */}
      <div className="flex items-end justify-between gap-2 px-2">
        <div className="flex items-center gap-1 bg-[#12161e]/95 border border-b-0 border-white/12 rounded-t-lg p-1">
          <button
            type="button"
            onClick={() => onChangeTab('action')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'action' && !collapsed
                ? 'bg-[#e59b2d] text-[#111318]'
                : 'text-[#b4bcc8] hover:text-white'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5" />
            {isAtomic ? 'Simulyatsiya' : 'O‘q otish va sinov'}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('parts')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'parts' && !collapsed
                ? 'bg-[#e59b2d] text-[#111318]'
                : 'text-[#b4bcc8] hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Qismlar ({installedCount}/{weapon.parts.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('visual')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === 'visual' && !collapsed
                ? 'bg-[#e59b2d] text-[#111318]'
                : 'text-[#b4bcc8] hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Ko‘rinish
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleAudio}
            className="h-8 px-2.5 bg-[#12161e]/95 border border-b-0 border-white/12 rounded-t-lg text-[#b4bcc8] hover:text-white transition-colors flex items-center cursor-pointer"
            title={audioEnabled ? 'Ovozni o‘chirish' : 'Ovozni yoqish'}
            aria-label={audioEnabled ? 'Ovozni o‘chirish' : 'Ovozni yoqish'}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            className="h-8 px-3 bg-[#12161e]/95 border border-b-0 border-white/12 rounded-t-lg text-xs font-medium text-[#b4bcc8] hover:text-white transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {collapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Ko‘rsatish
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                Yashirish
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Dock Panel */}
      <div className="bg-[#12161e]/95 border border-white/12 rounded-b-xl rounded-tr-xl px-4 py-3 text-[#f1f3f5]">
        {activeTab === 'action' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {isAtomic ? (
              <>
                <div className="flex items-center gap-3 flex-wrap">
                  {!simActive ? (
                    <button
                      type="button"
                      onClick={onTriggerNuclearSim}
                      className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#d94d26] hover:bg-[#eb5a31] text-white transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Flame className="w-4 h-4" />
                      To‘liq sinovni boshlash (T-5s)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onResetNuclearSim}
                      className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#e59b2d] hover:bg-[#f0aa3c] text-[#111318] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Eksponatni qayta tiklash
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onOpenHistory}
                    className="px-3.5 py-2.5 text-xs font-medium rounded-lg bg-white/8 hover:bg-white/14 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    Tarixi
                  </button>
                  <span className="text-xs text-[#cfd5de] flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#e59b2d]" />
                    {simActive
                      ? `${SIM_PHASE_LABELS[simPhase]}${simPhase === 'countdown' ? ` (T-${simTimeSec})` : ''}`
                      : 'Tarixiy eksponat va 6 bosqichli sahro vizual simulyatsiyasi'}
                  </span>
                </div>
                <div className="font-mono-tech text-xs text-[#b4bcc8] whitespace-nowrap shrink-0">
                  {weapon.yieldLabel}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onPointerDown={onFireDown}
                    onPointerUp={onFireUp}
                    onPointerLeave={onFireUp}
                    onPointerCancel={onFireUp}
                    className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#e59b2d] hover:bg-[#f0aa3c] active:scale-[0.98] text-[#111318] transition-all flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer select-none"
                  >
                    <Flame className="w-4 h-4" />
                    O‘q otish (Space)
                  </button>

                  <button
                    type="button"
                    onClick={onReload}
                    className="px-3.5 py-2.5 text-xs font-medium rounded-lg bg-white/8 hover:bg-white/14 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    O‘q yuklash (R)
                  </button>

                  <button
                    type="button"
                    onClick={onRackBolt}
                    className="px-3.5 py-2.5 text-xs font-medium rounded-lg bg-white/8 hover:bg-white/14 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {weapon.isPumpAction ? 'Pompa tortish' : 'Zatvor tortish'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleScope}
                    className={`px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                      scopeActive
                        ? 'bg-[#e59b2d]/20 border-[#e59b2d] text-[#f3ba5d]'
                        : 'bg-white/8 border-transparent hover:bg-white/14 text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Optika (V)
                  </button>

                  <button
                    type="button"
                    onClick={onOpenHistory}
                    className="px-3.5 py-2.5 text-xs font-medium rounded-lg bg-white/8 hover:bg-white/14 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" />
                    Tarixi
                  </button>

                  {debrisCount > 0 && (
                    <button
                      type="button"
                      onClick={onClearDebris}
                      className="px-3 py-2.5 text-xs font-medium rounded-lg bg-white/6 hover:bg-white/12 text-[#b4bcc8] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      title="Yerdagi gilzalar va nishondagi izlarini tozalash"
                    >
                      Tozalash ({debrisCount})
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                  {weapon.fireModes.length > 1 && (
                    <div className="flex items-center gap-0.5 bg-[#0b0e13] border border-white/10 rounded-lg p-0.5">
                      {weapon.fireModes.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => onChangeFireMode(m)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            fireMode === m
                              ? 'bg-white/18 text-white'
                              : 'text-[#8e97a5] hover:text-white'
                          }`}
                        >
                          {m === 'semi' ? 'Yakka' : 'Avto'}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={onToggleFreeTest}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      freeTestMode
                        ? 'bg-[#e59b2d]/18 border-[#e59b2d]/60 text-[#f3ba5d]'
                        : 'bg-transparent border-white/12 text-[#b4bcc8] hover:text-white'
                    }`}
                    title="Qismlar olib tashlangan bo‘lsa ham ichki mexanizmni sinab ko‘rish"
                  >
                    Qismisiz sinov: {freeTestMode ? 'Yoqilgan' : 'O‘chiq'}
                  </button>

                  {barrelHeat > 0.05 && (
                    <span className="font-mono-tech text-xs text-[#ff8f4a] whitespace-nowrap shrink-0">
                      Harorat {Math.round(barrelHeat * 100)}%
                    </span>
                  )}

                  <div className="font-mono-tech text-xs text-[#cfd5de] whitespace-nowrap shrink-0 pl-1">
                    {slideLockedOpen ? (
                      <span className="text-[#ff8f4a]">Zatvor ochiq (0)</span>
                    ) : magRemoved && !freeTestMode ? (
                      <span className="text-[#f0b454]">
                        O‘qdon yo‘q {chambered ? '· 1 ta stvolda' : ''}
                      </span>
                    ) : (
                      <span>
                        {ammo}/{weapon.magCapacity}
                        {chambered ? ' +1' : ''}
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'parts' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-[210px]">
                <Layers className="w-4 h-4 text-[#e59b2d] shrink-0" />
                <label htmlFor="explode-slider" className="text-xs text-[#cfd5de] whitespace-nowrap shrink-0">
                  Ajratish:
                </label>
                <input
                  id="explode-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={explodeAmount}
                  onChange={(e) => onChangeExplode(parseFloat(e.target.value))}
                  className="arsenal-slider flex-1"
                />
                <span className="font-mono-tech text-xs text-[#f0b454] w-10 text-right shrink-0">
                  {Math.round(explodeAmount * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangeExplode(explodeAmount > 0.5 ? 0 : 1)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white/8 hover:bg-white/14 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {explodeAmount > 0.5 ? 'Yig‘ib ko‘rsatish' : 'To‘liq ajratish'}
                </button>
                <button
                  type="button"
                  onClick={onStripAllRemovable}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white/8 hover:bg-white/14 text-[#f0b454] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Qismlarni yechish
                </button>
                <button
                  type="button"
                  onClick={onReassembleAll}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#e59b2d] hover:bg-[#f0aa3c] text-[#111318] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Qayta tiklash
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto arsenal-scroll pb-1">
              {weapon.parts.map((part) => {
                const isRemoved = removedParts.includes(part.id);
                const isSelected = selectedPartId === part.id;
                return (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      if (part.removable) {
                        onTogglePartRemoved(part.id);
                      }
                      onSelectPart(part.id);
                    }}
                    className={`px-2.5 py-1.5 text-[11px] font-medium rounded-md border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isRemoved
                        ? 'bg-transparent border-dashed border-white/25 text-[#8892a0] line-through hover:text-white hover:border-[#e59b2d]'
                        : isSelected
                          ? 'bg-[#e59b2d]/20 border-[#e59b2d] text-white'
                          : 'bg-white/6 border-white/10 text-[#dce1e8] hover:bg-white/12'
                    }`}
                    title={part.removable ? (isRemoved ? 'O‘rnatish' : 'Olib tashlash') : 'Asosiy korpus'}
                  >
                    {part.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'visual' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-[#8f98a6] mr-1">Material:</span>
              {FINISH_IDS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => onChangeFinish(f)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    finish === f
                      ? 'bg-[#e59b2d] text-[#111318]'
                      : 'bg-white/6 text-[#b4bcc8] hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {FINISH_LABELS[f]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-[#8f98a6] mr-1">Muhit:</span>
              {ENV_IDS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => onChangeEnvironment(e)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    environment === e
                      ? 'bg-white/20 text-white'
                      : 'bg-white/6 text-[#b4bcc8] hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {ENV_LABELS[e]}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-[#8f98a6] mr-1">Kamera:</span>
              {CAM_PRESETS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onCameraPreset(c.id)}
                  className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-white/6 text-[#b4bcc8] hover:bg-white/12 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
