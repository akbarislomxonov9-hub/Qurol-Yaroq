import { useEffect, useRef } from 'react';
import type { WeaponSpec } from '../data/weapons';

interface ScopeOverlayProps {
  active: boolean;
  weapon: WeaponSpec;
  zoom: number;
  recoilKick: number;
  ammo: number;
  onChangeZoom: (z: number) => void;
  onFire: () => void;
  onExit: () => void;
}

export function ScopeOverlay({
  active,
  weapon,
  zoom,
  recoilKick,
  ammo,
  onChangeZoom,
  onFire,
  onExit,
}: ScopeOverlayProps) {
  const reticleRef = useRef<HTMLDivElement | null>(null);
  const swayRef = useRef({ dx: 0, dy: 0 });

  useEffect(() => {
    if (!active || !reticleRef.current) return;
    reticleRef.current.style.transform = `translate(${swayRef.current.dx}px, ${swayRef.current.dy - recoilKick * 18}px)`;
  }, [active, recoilKick]);

  useEffect(() => {
    if (!active) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1 : -1;
      onChangeZoom(Math.min(16, Math.max(2, zoom + delta * 2)));
    };
    const onMove = (e: MouseEvent) => {
      if (!reticleRef.current) return;
      const dx = ((e.clientX / window.innerWidth) - 0.5) * 26;
      const dy = ((e.clientY / window.innerHeight) - 0.5) * 20;
      swayRef.current = { dx, dy };
      reticleRef.current.style.transform = `translate(${dx}px, ${dy - recoilKick * 18}px)`;
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('mousemove', onMove);
    };
  }, [active, zoom, recoilKick, onChangeZoom]);

  if (!active || weapon.isAtomic) return null;

  const isSVD = weapon.id === 'svd';
  const isSniper =
    weapon.id === 'awp' || weapon.id === 'm82' || weapon.id === 'svd' || weapon.id === 'rpg7';
  const isRedDot =
    weapon.id === 'm4a1' || weapon.id === 'scarh';

  return (
    <div
      className="fixed inset-0 z-[35] select-none cursor-crosshair overflow-hidden"
      onClick={onFire}
    >
      {/* Heavy dark optic vignette mask */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isSniper
            ? 'radial-gradient(circle at center, transparent 0%, transparent 33%, rgba(6,8,12,0.88) 34.5%, rgba(4,5,8,0.98) 52%)'
            : 'radial-gradient(circle at center, transparent 0%, transparent 48%, rgba(6,8,12,0.72) 78%, rgba(4,5,8,0.94) 100%)',
        }}
      />

      {/* Lens glass edge ring */}
      {isSniper && (
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-[#1f242e] pointer-events-none shadow-2xl"
          style={{ width: 'min(68vh, 68vw)', height: 'min(68vh, 68vw)' }}
        />
      )}

      {/* Reticle Layer */}
      <div
        ref={reticleRef}
        className="absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-75"
      >
        {isSVD ? (
          /* Classic PSO-1 illuminated chevron & rangefinder reticle */
          <svg viewBox="0 0 320 320" className="w-[min(66vh,66vw)] h-[min(66vh,66vw)]">
            <line x1="20" y1="160" x2="132" y2="160" stroke="#111" strokeWidth="2" />
            <line x1="188" y1="160" x2="300" y2="160" stroke="#111" strokeWidth="2" />
            <line x1="160" y1="188" x2="160" y2="280" stroke="#111" strokeWidth="2" />
            {/* Glowing PSO-1 chevron */}
            <path d="M150 168 L160 156 L170 168" fill="none" stroke="#ff3b2f" strokeWidth="2.2" />
            <path d="M152 184 L160 175 L168 184" fill="none" stroke="#ff3b2f" strokeWidth="1.6" />
            <path d="M153 200 L160 192 L167 200" fill="none" stroke="#ff3b2f" strokeWidth="1.4" />
            {/* Rangefinder stadiametric curve */}
            <path d="M62 232 Q95 212 128 202" fill="none" stroke="#111" strokeWidth="1.5" />
            <line x1="62" y1="238" x2="128" y2="238" stroke="#111" strokeWidth="1.5" />
            <text x="64" y="250" fontSize="9" fill="#111" fontFamily="IBM Plex Mono">2  4  6  8  10</text>
          </svg>
        ) : isSniper ? (
          /* Precision Mil-Dot Sniper Crosshair */
          <svg viewBox="0 0 320 320" className="w-[min(66vh,66vw)] h-[min(66vh,66vw)]">
            <line x1="16" y1="160" x2="304" y2="160" stroke="#0c0e12" strokeWidth="1.5" />
            <line x1="160" y1="16" x2="160" y2="304" stroke="#0c0e12" strokeWidth="1.5" />
            <line x1="16" y1="160" x2="90" y2="160" stroke="#0c0e12" strokeWidth="3.2" />
            <line x1="230" y1="160" x2="304" y2="160" stroke="#0c0e12" strokeWidth="3.2" />
            <line x1="160" y1="230" x2="160" y2="304" stroke="#0c0e12" strokeWidth="3.2" />
            {[-48, -32, -16, 16, 32, 48].map((o) => (
              <g key={o}>
                <circle cx={160 + o} cy={160} r={2} fill="#0c0e12" />
                <circle cx={160} cy={160 + o} r={2} fill="#0c0e12" />
              </g>
            ))}
            <circle cx={160} cy={160} r={2.4} fill="#ff3b2f" />
          </svg>
        ) : isRedDot ? (
          /* Holographic Red-Dot Circle */
          <svg viewBox="0 0 200 200" className="w-56 h-56">
            <circle cx="100" cy="100" r="34" fill="none" stroke="#ff3b2f" strokeWidth="2" opacity="0.88" />
            <line x1="60" y1="100" x2="72" y2="100" stroke="#ff3b2f" strokeWidth="2" />
            <line x1="128" y1="100" x2="140" y2="100" stroke="#ff3b2f" strokeWidth="2" />
            <line x1="100" y1="60" x2="100" y2="72" stroke="#ff3b2f" strokeWidth="2" />
            <line x1="100" y1="128" x2="100" y2="140" stroke="#ff3b2f" strokeWidth="2" />
            <circle cx="100" cy="100" r="2.8" fill="#ff3b2f" />
          </svg>
        ) : (
          /* Crisp Iron-Sight Reference */
          <svg viewBox="0 0 180 180" className="w-40 h-40">
            <line x1="72" y1="90" x2="84" y2="90" stroke="#f0b454" strokeWidth="2" />
            <line x1="96" y1="90" x2="108" y2="90" stroke="#f0b454" strokeWidth="2" />
            <line x1="90" y1="94" x2="90" y2="108" stroke="#f0b454" strokeWidth="2.5" />
            <circle cx="90" cy="90" r="2" fill="#ff3b2f" />
          </svg>
        )}
      </div>

      {/* Subtle Scope HUD info (top & bottom) */}
      <div className="fixed top-18 left-1/2 -translate-x-1/2 flex items-center gap-4 text-xs font-mono-tech text-[#f0b454] bg-[#0c0e13]/85 px-4 py-1.5 rounded-lg border border-white/12 pointer-events-none">
        <span>{weapon.name}</span>
        <span aria-hidden="true">·</span>
        <span>Kattalashtirish: {zoom}×</span>
        <span aria-hidden="true">·</span>
        <span>O‘q: {ammo}/{weapon.magCapacity}</span>
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 pointer-events-auto">
        <span className="text-xs text-[#cfd5de] bg-[#0c0e13]/85 px-3 py-1.5 rounded-lg border border-white/10">
          G‘ildirak: Zoom · Bosish/Space: O‘q otish
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExit();
          }}
          className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#e59b2d] hover:bg-[#f0aa3c] text-[#111318] transition-colors cursor-pointer"
        >
          Optikadan chiqish (V / Esc)
        </button>
      </div>
    </div>
  );
}
