import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, RotateCcw, Trash2 } from 'lucide-react';
import {
  ArmoryViewport,
  type ArmoryViewportHandle,
  type SimPhase,
} from './components/ArmoryViewport';
import { CatalogDrawer } from './components/CatalogDrawer';
import { ControlDock, type DockTab } from './components/ControlDock';
import { HistoryModal } from './components/HistoryModal';
import { ScopeOverlay } from './components/ScopeOverlay';
import {
  CATEGORY_LABELS,
  WEAPONS,
  type EnvironmentId,
  type FinishId,
  type FireMode,
  type WeaponCategory,
  type WeaponSpec,
} from './data/weapons';
import { soundEngine } from './audio/soundEngine';

const NAV_CATEGORIES: WeaponCategory[] = [
  'avtomat',
  'topponcha',
  'snayper',
  'ogir',
  'atom',
];

function defaultScopeZoom(weaponId: string): number {
  if (weaponId === 'awp' || weaponId === 'm82') return 8;
  if (weaponId === 'svd' || weaponId === 'rpg7') return 4;
  return 2;
}

export default function App() {
  const viewportRef = useRef<ArmoryViewportHandle | null>(null);

  const [weaponId, setWeaponId] = useState<string>('ak47');
  const weapon = useMemo(
    () => WEAPONS.find((w) => w.id === weaponId) ?? WEAPONS[0],
    [weaponId]
  );

  const [catalogOpen, setCatalogOpen] = useState(false);
  const [catalogCategory, setCatalogCategory] = useState<WeaponCategory | 'all'>('all');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [dockTab, setDockTab] = useState<DockTab>('action');

  const [finish, setFinish] = useState<FinishId>('standard');
  const [environment, setEnvironment] = useState<EnvironmentId>('studio');
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [removedParts, setRemovedParts] = useState<string[]>([]);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);

  const [ammo, setAmmo] = useState(weapon.magCapacity);
  const [chambered, setChambered] = useState(true);
  const [slideLockedOpen, setSlideLockedOpen] = useState(false);
  const [barrelHeat, setBarrelHeat] = useState(0);
  const [debrisCount, setDebrisCount] = useState(0);

  const [fireMode, setFireMode] = useState<FireMode>(weapon.fireModes[0]);
  const [freeTestMode, setFreeTestMode] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [targetHits, setTargetHits] = useState(0);
  const [flashOpacity, setFlashOpacity] = useState(0);
  const [simActive, setSimActive] = useState(false);
  const [simPhase, setSimPhase] = useState<SimPhase>('idle');
  const [simTimeSec, setSimTimeSec] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [scopeActive, setScopeActive] = useState(false);
  const [scopeZoom, setScopeZoom] = useState<number>(() => defaultScopeZoom('ak47'));
  const [recoilKick, setRecoilKick] = useState(0);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [snapshotUrl, setSnapshotUrl] = useState<string | null>(null);

  const noticeTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const recoilKickTimerRef = useRef<number | null>(null);
  const snapshotTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(null), 2400);
  }, []);

  const selectWeapon = useCallback(
    (next: WeaponSpec) => {
      if (burstTimerRef.current) {
        window.clearInterval(burstTimerRef.current);
        burstTimerRef.current = null;
      }
      setWeaponId(next.id);
      setRemovedParts([]);
      setSelectedPartId(null);
      setExplodeAmount(0);
      setAmmo(next.magCapacity);
      setChambered(!next.isAtomic);
      setSlideLockedOpen(false);
      setBarrelHeat(0);
      setDebrisCount(0);
      setFireMode(next.fireModes[0]);
      setSimActive(false);
      setSimPhase('idle');
      setSimTimeSec(0);
      setFlashOpacity(0);
      setEnvironment(next.isAtomic ? 'desert' : 'studio');
      setScopeActive(false);
      setScopeZoom(defaultScopeZoom(next.id));
      setDockTab('action');
      if (simActive) {
        viewportRef.current?.resetNuclearSim();
      }
    },
    [simActive]
  );

  const captureFreshSnapshot = useCallback((delayMs = 0) => {
    if (snapshotTimerRef.current) window.clearTimeout(snapshotTimerRef.current);
    const run = () => {
      setSnapshotUrl(viewportRef.current?.captureSnapshot() ?? null);
    };
    if (delayMs > 0) {
      snapshotTimerRef.current = window.setTimeout(run, delayMs);
    } else {
      run();
    }
  }, []);

  const openHistory = useCallback(() => {
    const wasScoped = scopeActive;
    if (wasScoped) setScopeActive(false);
    setHistoryOpen(true);
    captureFreshSnapshot(wasScoped ? 260 : 0);
  }, [scopeActive, captureFreshSnapshot]);

  const handleHistorySelectWeapon = useCallback(
    (next: WeaponSpec) => {
      selectWeapon(next);
      setSnapshotUrl(null);
      captureFreshSnapshot(220);
    },
    [selectWeapon, captureFreshSnapshot]
  );

  const toggleScope = useCallback(() => {
    const w = weaponRef.current;
    if (w.isAtomic) return;
    setScopeActive((prev) => {
      const next = !prev;
      if (next) {
        setScopeZoom(defaultScopeZoom(w.id));
        setSelectedPartId(null);
        setCatalogOpen(false);
      }
      return next;
    });
  }, []);

  const handleNavCategory = useCallback((cat: WeaponCategory) => {
    setCatalogCategory(cat === 'avtomat' ? 'all' : cat);
    setCatalogOpen(true);
  }, []);

  const ammoRef = useRef(ammo);
  ammoRef.current = ammo;
  const chamberedRef = useRef(chambered);
  chamberedRef.current = chambered;
  const removedRef = useRef(removedParts);
  removedRef.current = removedParts;
  const freeTestRef = useRef(freeTestMode);
  freeTestRef.current = freeTestMode;
  const weaponRef = useRef(weapon);
  weaponRef.current = weapon;
  const scopeActiveRef = useRef(scopeActive);
  scopeActiveRef.current = scopeActive;

  const pulseScopeRecoil = useCallback(() => {
    if (!scopeActiveRef.current) return;
    setRecoilKick(1);
    if (recoilKickTimerRef.current) window.clearTimeout(recoilKickTimerRef.current);
    recoilKickTimerRef.current = window.setTimeout(() => setRecoilKick(0), 120);
  }, []);

  const fireOnce = useCallback(() => {
    const w = weaponRef.current;
    if (w.isAtomic) {
      viewportRef.current?.triggerNuclearSim();
      return;
    }

    const magRemoved = w.parts.some(
      (p) => p.isMagazine && removedRef.current.includes(p.id)
    );
    const triggerRemoved = w.parts.some(
      (p) => p.isTrigger && removedRef.current.includes(p.id)
    );
    const barrelRemoved = w.parts.some(
      (p) => p.id === 'barrel' && removedRef.current.includes(p.id)
    );

    if (!freeTestRef.current && (triggerRemoved || barrelRemoved)) {
      soundEngine.playDryFire();
      showNotice(
        triggerRemoved
          ? 'Tepki yechilgan — "Qismisiz sinov"ni yoqing yoki qayta o‘rnating'
          : 'Stvol yechilgan — "Qismisiz sinov"ni yoqing yoki qayta o‘rnating'
      );
      return;
    }

    if (freeTestRef.current) {
      const willLock =
        Boolean(w.locksOpenOnEmpty) && !magRemoved && ammoRef.current === 1;
      viewportRef.current?.triggerFire(willLock);
      pulseScopeRecoil();
      if (ammoRef.current > 0 && !magRemoved) {
        const nextAmmo = Math.max(0, ammoRef.current - 1);
        setAmmo(nextAmmo);
        if (nextAmmo === 0 && w.locksOpenOnEmpty) {
          setSlideLockedOpen(true);
        }
      }
      return;
    }

    if (magRemoved) {
      if (chamberedRef.current) {
        viewportRef.current?.triggerFire(Boolean(w.locksOpenOnEmpty));
        pulseScopeRecoil();
        setChambered(false);
        if (w.locksOpenOnEmpty) setSlideLockedOpen(true);
        showNotice('Stvoldagi oxirgi o‘q otildi! O‘qdonni joylang.');
      } else {
        soundEngine.playDryFire();
        showNotice('O‘qdon yechilgan — bo‘sh zarba (Click)');
      }
      return;
    }

    if (chamberedRef.current || ammoRef.current > 0) {
      const nextAmmo = Math.max(0, ammoRef.current - 1);
      const isLast = nextAmmo === 0;
      viewportRef.current?.triggerFire(isLast && Boolean(w.locksOpenOnEmpty));
      pulseScopeRecoil();
      setAmmo(nextAmmo);
      if (nextAmmo > 0) {
        setChambered(true);
        setSlideLockedOpen(false);
      } else {
        setChambered(false);
        if (w.locksOpenOnEmpty) {
          setSlideLockedOpen(true);
          showNotice('Oxirgi o‘q otildi — zatvor ochiq qulflandi (R - yuklash)');
        }
      }
    } else {
      soundEngine.playDryFire();
      showNotice('O‘q tugadi — "O‘q yuklash" (R) tugmasini bosing');
    }
  }, [showNotice, pulseScopeRecoil]);

  const stopBurst = useCallback(() => {
    if (burstTimerRef.current) {
      window.clearInterval(burstTimerRef.current);
      burstTimerRef.current = null;
    }
  }, []);

  const handleFireDown = useCallback(() => {
    fireOnce();
    if (
      fireMode === 'auto' &&
      !weaponRef.current.isAtomic &&
      weaponRef.current.rpm > 0
    ) {
      stopBurst();
      const intervalMs = Math.max(65, Math.round(60000 / weaponRef.current.rpm));
      burstTimerRef.current = window.setInterval(fireOnce, intervalMs);
    }
  }, [fireMode, fireOnce, stopBurst]);

  const handleReload = useCallback(() => {
    if (weapon.isAtomic) return;
    const magPart = weapon.parts.find((p) => p.isMagazine || p.isWarhead);
    if (magPart && removedParts.includes(magPart.id)) {
      setRemovedParts((prev) => prev.filter((id) => id !== magPart.id));
    }
    setAmmo(weapon.magCapacity);
    setChambered(true);
    setSlideLockedOpen(false);
    viewportRef.current?.triggerReload();
    showNotice('O‘qdon to‘liq yuklandi — zatvor yopildi');
  }, [weapon, removedParts, showNotice]);

  const handleRackBolt = useCallback(() => {
    if (weapon.isAtomic) return;
    viewportRef.current?.triggerRackBolt();
    setSlideLockedOpen(false);
    if (ammo > 0) setChambered(true);
  }, [weapon, ammo]);

  const togglePartRemoved = useCallback(
    (partId: string) => {
      const meta = weapon.parts.find((p) => p.id === partId);
      if (!meta || !meta.removable) {
        showNotice('Asosiy korpusni yechib bo‘lmaydi');
        return;
      }
      setRemovedParts((prev) => {
        const removing = !prev.includes(partId);
        soundEngine.playSnap(!removing);
        showNotice(
          removing ? `${meta.name} olib tashlandi` : `${meta.name} qayta o‘rnatildi`
        );
        return removing ? [...prev, partId] : prev.filter((id) => id !== partId);
      });
    },
    [weapon, showNotice]
  );

  const stripAllRemovable = useCallback(() => {
    const ids = weapon.parts.filter((p) => p.removable).map((p) => p.id);
    setRemovedParts(ids);
    soundEngine.playSnap(false);
    showNotice('Barcha yechiluvchi qismlar olib tashlandi — Qismisiz sinab ko‘ring!');
  }, [weapon, showNotice]);

  const reassembleAll = useCallback(() => {
    setRemovedParts([]);
    setExplodeAmount(0);
    setSlideLockedOpen(false);
    soundEngine.playSnap(true);
    showNotice('Qurol to‘liq qayta tiklandi');
  }, [showNotice]);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      soundEngine.enabled = !prev;
      return !prev;
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) handleFireDown();
      } else if (e.code === 'KeyR') {
        handleReload();
      } else if (e.code === 'KeyH') {
        setDockCollapsed((c) => !c);
      } else if (e.code === 'KeyE') {
        setExplodeAmount((v) => (v > 0.5 ? 0 : 1));
      } else if (e.code === 'KeyV') {
        toggleScope();
      } else if (e.code === 'Escape') {
        if (scopeActiveRef.current) setScopeActive(false);
        else setHistoryOpen(false);
        setCatalogOpen(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') stopBurst();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      if (recoilKickTimerRef.current) window.clearTimeout(recoilKickTimerRef.current);
      if (snapshotTimerRef.current) window.clearTimeout(snapshotTimerRef.current);
      stopBurst();
    };
  }, [handleFireDown, handleReload, stopBurst, toggleScope]);

  const selectedPartMeta = useMemo(
    () => weapon.parts.find((p) => p.id === selectedPartId) ?? null,
    [weapon, selectedPartId]
  );
  const hoveredPartMeta = useMemo(
    () => weapon.parts.find((p) => p.id === hoveredPartId) ?? null,
    [weapon, hoveredPartId]
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e1116] text-[#f1f3f5]">
      {/* Fullscreen 3D WebGL Viewport */}
      <div className="absolute inset-0">
        <ArmoryViewport
          ref={viewportRef}
          weapon={weapon}
          finish={finish}
          environment={environment}
          explodeAmount={explodeAmount}
          removedParts={removedParts}
          selectedPartId={selectedPartId}
          slideLockedOpen={slideLockedOpen}
          scopeActive={scopeActive}
          scopeZoom={scopeZoom}
          onSelectPart={setSelectedPartId}
          onHoverPart={setHoveredPartId}
          onTargetHit={setTargetHits}
          onFlashChange={setFlashOpacity}
          onSimStatusChange={setSimActive}
          onSimPhaseChange={(phase, sec) => {
            setSimPhase(phase);
            setSimTimeSec(sec);
          }}
          onHeatChange={setBarrelHeat}
          onDebrisCountChange={setDebrisCount}
        />
      </div>

      {/* Atomic Thermal Double-Flash Overlay */}
      {flashOpacity > 0.01 && (
        <div
          className="fixed inset-0 bg-[#fff8e6] pointer-events-none z-40"
          style={{ opacity: flashOpacity }}
        />
      )}

      {/* Dramatic Atomic Countdown Overlay (T-5 .. T-1) */}
      {simActive && simPhase === 'countdown' && simTimeSec > 0 && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-30">
          <div className="text-center">
            <p className="font-mono-tech text-xs tracking-widest uppercase text-[#f0b454]">
              Sinov boshlanishiga qoldi
            </p>
            <p className="font-display text-8xl font-bold text-white leading-none drop-shadow-lg">
              {simTimeSec}
            </p>
          </div>
        </div>
      )}

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="fixed top-0 inset-x-0 z-30 h-14 px-5 flex items-center justify-between gap-8 bg-[#0e1116]/90 border-b border-white/10">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            viewportRef.current?.resetView();
          }}
          className="font-display text-2xl font-bold tracking-wider text-white whitespace-nowrap shrink-0"
        >
          Arsenal 3D
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#b4bcc8]">
          {NAV_CATEGORIES.map((cat) => {
            const active = weapon.category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleNavCategory(cat)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 ${
                  active
                    ? 'text-white border-b-2 border-[#e59b2d]'
                    : 'hover:text-white border-b-2 border-transparent'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            );
          })}
          <button
            type="button"
            onClick={openHistory}
            className="whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 hover:text-white border-b-2 border-transparent text-[#f0b454]"
          >
            Tarixi
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => {
              setCatalogCategory('all');
              setCatalogOpen(true);
            }}
            className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#e59b2d] hover:bg-[#f0aa3c] text-[#111318] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Barcha qurollar ({WEAPONS.length})
          </button>
        </div>
      </header>

      {/* Quiet Top-Left Weapon Identity & Metadata */}
      <div className="fixed top-18 left-5 z-20 pointer-events-none select-none max-w-md">
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight leading-none text-white drop-shadow-sm">
          {weapon.name}
        </h1>
        <p className="text-xs sm:text-sm text-[#c6ccd6] mt-1">{weapon.subtitle}</p>
        <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-mono-tech text-[#9aa4b2] mt-1.5">
          <span>{weapon.year}</span>
          <span aria-hidden="true">·</span>
          <span>{weapon.origin}</span>
          <span aria-hidden="true">·</span>
          <span>{weapon.isAtomic ? weapon.yieldLabel : weapon.caliber}</span>
          {!weapon.isAtomic && (
            <>
              <span aria-hidden="true">·</span>
              <span>Nishon: {targetHits}</span>
            </>
          )}
        </div>
      </div>

      {/* Hover Part Label */}
      {hoveredPartMeta && hoveredPartMeta.id !== selectedPartId && (
        <div className="fixed top-18 right-5 z-20 pointer-events-none bg-[#12161e]/92 border border-white/12 px-3 py-1.5 rounded-lg text-xs text-[#e2e7ee]">
          {hoveredPartMeta.name}
        </div>
      )}

      {/* Selected Part Inspector Popover */}
      {selectedPartMeta && (
        <div className="fixed top-18 right-5 z-20 w-72 bg-[#12161e]/94 border border-white/12 rounded-xl p-3.5 text-[#f1f3f5]">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-display text-lg font-semibold leading-tight text-white">
                {selectedPartMeta.name}
              </p>
              <p className="text-[11px] text-[#9aa1ad] mt-1 leading-relaxed">
                {selectedPartMeta.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPartId(null)}
              className="text-xs text-[#8e97a5] hover:text-white cursor-pointer px-1"
              aria-label="Yopish"
            >
              ✕
            </button>
          </div>
          {selectedPartMeta.removable && (
            <button
              type="button"
              onClick={() => togglePartRemoved(selectedPartMeta.id)}
              className={`mt-3 w-full py-1.5 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                removedParts.includes(selectedPartMeta.id)
                  ? 'bg-[#e59b2d] text-[#111318] hover:bg-[#f0aa3c]'
                  : 'bg-white/10 text-white hover:bg-white/18'
              }`}
            >
              {removedParts.includes(selectedPartMeta.id) ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  Qayta o‘rnatish
                </>
              ) : (
                <>
                  <Trash2 className="w-3.5 h-3.5" />
                  Olib tashlash (Qismisiz sinash)
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Brief Action Notice Toast */}
      {notice && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 pointer-events-none bg-[#12161e]/95 border border-[#e59b2d]/45 px-4 py-1.5 rounded-lg text-xs font-medium text-[#f5d28c] whitespace-nowrap">
          {notice}
        </div>
      )}

      {/* Subtle 360° Interaction Hint above Dock */}
      {!dockCollapsed && !scopeActive && (
        <div className="fixed bottom-[126px] left-1/2 -translate-x-1/2 z-10 pointer-events-none hidden sm:flex items-center gap-2 text-[11px] text-[#8f98a6]">
          <span>360° aylantirish / Zoom: Sichqoncha</span>
          <span aria-hidden="true">·</span>
          <span>Qismni tanlash: Bosish</span>
          <span aria-hidden="true">·</span>
          <span>Otish: Space</span>
          {!weapon.isAtomic && (
            <>
              <span aria-hidden="true">·</span>
              <span>Optika: V</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span>Ajratish: E</span>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      {!scopeActive && (
        <ControlDock
          weapon={weapon}
          collapsed={dockCollapsed}
          onToggleCollapse={() => setDockCollapsed((c) => !c)}
          activeTab={dockTab}
          onChangeTab={(t) => {
            setDockTab(t);
            if (dockCollapsed) setDockCollapsed(false);
          }}
          ammo={ammo}
          chambered={chambered}
          slideLockedOpen={slideLockedOpen}
          barrelHeat={barrelHeat}
          debrisCount={debrisCount}
          onClearDebris={() => {
            viewportRef.current?.clearDebris();
            setDebrisCount(0);
            showNotice('Gilzalar va nishon izlari tozalandi');
          }}
          fireMode={fireMode}
          onChangeFireMode={setFireMode}
          freeTestMode={freeTestMode}
          onToggleFreeTest={() => setFreeTestMode((f) => !f)}
          onFireDown={handleFireDown}
          onFireUp={stopBurst}
          onReload={handleReload}
          onRackBolt={handleRackBolt}
          scopeActive={scopeActive}
          onToggleScope={toggleScope}
          onOpenHistory={openHistory}
          simActive={simActive}
          simPhase={simPhase}
          simTimeSec={simTimeSec}
          onTriggerNuclearSim={() => viewportRef.current?.triggerNuclearSim()}
          onResetNuclearSim={() => viewportRef.current?.resetNuclearSim()}
          explodeAmount={explodeAmount}
          onChangeExplode={setExplodeAmount}
          removedParts={removedParts}
          onTogglePartRemoved={togglePartRemoved}
          onStripAllRemovable={stripAllRemovable}
          onReassembleAll={reassembleAll}
          selectedPartId={selectedPartId}
          onSelectPart={setSelectedPartId}
          finish={finish}
          onChangeFinish={setFinish}
          environment={environment}
          onChangeEnvironment={setEnvironment}
          onCameraPreset={(p) => viewportRef.current?.setCameraPreset(p)}
          audioEnabled={audioEnabled}
          onToggleAudio={toggleAudio}
        />
      )}

      {/* Realistic ADS / Sniper Scope Overlay */}
      <ScopeOverlay
        active={scopeActive}
        weapon={weapon}
        zoom={scopeZoom}
        recoilKick={recoilKick}
        ammo={ammo}
        onChangeZoom={setScopeZoom}
        onFire={fireOnce}
        onExit={() => setScopeActive(false)}
      />

      {/* Historical Dossier Modal with Live 3D Photo */}
      <HistoryModal
        open={historyOpen}
        weapon={weapon}
        snapshotUrl={snapshotUrl}
        onSelectWeapon={handleHistorySelectWeapon}
        onClose={() => setHistoryOpen(false)}
      />

      {/* Slide-Over Catalog Drawer */}
      <CatalogDrawer
        open={catalogOpen}
        activeWeaponId={weaponId}
        activeCategory={catalogCategory}
        onSelectCategory={setCatalogCategory}
        onSelectWeapon={selectWeapon}
        onClose={() => setCatalogOpen(false)}
      />
    </div>
  );
}
