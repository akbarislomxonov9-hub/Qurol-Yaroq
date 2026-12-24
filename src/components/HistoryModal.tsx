import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  WEAPONS,
  type WeaponSpec,
} from '../data/weapons';
import { WEAPON_HISTORY } from '../data/weaponHistory';
import {
  LOCAL_WEAPON_PHOTOS,
  resolveRealWeaponPhoto,
} from '../data/weaponPhotos';

interface HistoryModalProps {
  open: boolean;
  weapon: WeaponSpec;
  snapshotUrl: string | null;
  onSelectWeapon: (w: WeaponSpec) => void;
  onClose: () => void;
}

export function HistoryModal({
  open,
  weapon,
  snapshotUrl,
  onSelectWeapon,
  onClose,
}: HistoryModalProps) {
  const [viewMode, setViewMode] = useState<'photo' | '3d'>('photo');
  const [realPhotoUrl, setRealPhotoUrl] = useState<string | null>(
    LOCAL_WEAPON_PHOTOS[weapon.id] ?? null
  );
  const [photoSource, setPhotoSource] = useState<'museum' | 'archive' | null>(
    LOCAL_WEAPON_PHOTOS[weapon.id] ? 'museum' : null
  );
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setPhotoError(false);
    setViewMode('photo');

    const local = LOCAL_WEAPON_PHOTOS[weapon.id];
    if (local) {
      setRealPhotoUrl(local);
      setPhotoSource('museum');
      setPhotoLoading(false);
      return;
    }

    setRealPhotoUrl(null);
    setPhotoSource(null);
    setPhotoLoading(true);
    resolveRealWeaponPhoto(weapon.id).then((res) => {
      if (cancelled) return;
      if (res) {
        setRealPhotoUrl(res.url);
        setPhotoSource(res.source);
      } else {
        setPhotoError(true);
      }
      setPhotoLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [open, weapon.id]);

  if (!open) return null;

  const showRealPhoto =
    viewMode === 'photo' && Boolean(realPhotoUrl) && !photoError;

  const entry = WEAPON_HISTORY[weapon.id] ?? {
    summary: weapon.description,
    capabilities: [weapon.caliber, weapon.weightKg, weapon.effectiveRange],
    usedIn: ['Tarixiy muzey va o‘quv arxivlarida'],
    notableFact: `${weapon.year}-yilda yaratilgan.`,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/72 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-[#12161e] border border-white/12 rounded-2xl overflow-hidden flex flex-col text-[#f1f3f5]"
        onClick={(e) => e.stopPropagation()}
        aria-label={`${weapon.name} tarixi`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <p className="text-xs font-mono-tech text-[#e59b2d]">
              {CATEGORY_LABELS[weapon.category]} · {weapon.year} · {weapon.origin}
            </p>
            <h2 className="font-display text-3xl font-bold tracking-wide leading-tight text-white">
              {weapon.name} — Tarixi va imkoniyatlari
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#b4bcc8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto arsenal-scroll p-6 space-y-6">
          {/* Real Photograph & Live 3D View Switcher */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-5 items-stretch">
            <div className="md:col-span-3 flex flex-col gap-2">
              <div className="flex-1 rounded-xl overflow-hidden border border-white/10 bg-[#0b0e14] flex items-center justify-center min-h-[260px]">
                {showRealPhoto && realPhotoUrl ? (
                  <img
                    src={realPhotoUrl}
                    alt={`${weapon.name} haqiqiy rasmi`}
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoError(true)}
                    className={`w-full h-full max-h-[340px] ${
                      photoSource === 'museum' ? 'object-cover' : 'object-contain p-2 bg-[#f3f4f6]/5'
                    }`}
                  />
                ) : viewMode === 'photo' && photoLoading ? (
                  <span className="text-xs text-[#8f98a6]">
                    Haqiqiy rasm yuklanmoqda…
                  </span>
                ) : snapshotUrl ? (
                  <img
                    src={snapshotUrl}
                    alt={weapon.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full max-h-[340px] object-cover"
                  />
                ) : (
                  <span className="text-xs text-[#8f98a6]">Rasm tayyorlanmoqda…</span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1 bg-[#0b0e13] border border-white/10 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoError(false);
                      setViewMode('photo');
                    }}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      viewMode === 'photo'
                        ? 'bg-[#e59b2d] text-[#111318]'
                        : 'text-[#b4bcc8] hover:text-white'
                    }`}
                  >
                    Haqiqiy rasm
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      viewMode === '3d'
                        ? 'bg-[#e59b2d] text-[#111318]'
                        : 'text-[#b4bcc8] hover:text-white'
                    }`}
                  >
                    3D ko‘rinish
                  </button>
                </div>

                <span className="text-[11px] font-mono-tech text-[#8f98a6]">
                  {showRealPhoto
                    ? photoSource === 'museum'
                      ? 'Muzey eksponati rasmi'
                      : 'Fotoarxiv (Wikimedia)'
                    : 'Jonli 3D model tasviri'}
                </span>
              </div>
            </div>

            <div className="md:col-span-2 flex flex-col justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white mb-2">
                  Texnik ko‘rsatkichlar
                </h3>
                <dl className="divide-y divide-white/8 text-xs font-mono-tech">
                  <div className="flex justify-between py-2 gap-3">
                    <dt className="text-[#8f98a6]">Kalibr / Tur</dt>
                    <dd className="text-white text-right">
                      {weapon.isAtomic ? weapon.yieldLabel : weapon.caliber}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2 gap-3">
                    <dt className="text-[#8f98a6]">Vazni</dt>
                    <dd className="text-white">{weapon.weightKg}</dd>
                  </div>
                  <div className="flex justify-between py-2 gap-3">
                    <dt className="text-[#8f98a6]">Uzunligi</dt>
                    <dd className="text-white">{weapon.lengthMm}</dd>
                  </div>
                  {!weapon.isAtomic && (
                    <>
                      <div className="flex justify-between py-2 gap-3">
                        <dt className="text-[#8f98a6]">O‘q tezligi</dt>
                        <dd className="text-white">{weapon.muzzleVelocity}</dd>
                      </div>
                      <div className="flex justify-between py-2 gap-3">
                        <dt className="text-[#8f98a6]">Masofa</dt>
                        <dd className="text-white">{weapon.effectiveRange}</dd>
                      </div>
                      <div className="flex justify-between py-2 gap-3">
                        <dt className="text-[#8f98a6]">O‘qdon sig‘imi</dt>
                        <dd className="text-white">{weapon.magCapacity} ta</dd>
                      </div>
                    </>
                  )}
                </dl>
              </div>
              <p className="text-xs text-[#f0b454] bg-[#e59b2d]/10 border border-[#e59b2d]/25 rounded-lg p-3 leading-relaxed">
                {entry.notableFact}
              </p>
            </div>
          </div>

          {/* Summary */}
          <div>
            <h3 className="font-display text-xl font-semibold text-white mb-2">
              Tarixiy sharhi
            </h3>
            <p className="text-sm text-[#c6ccd6] leading-relaxed">{entry.summary}</p>
          </div>

          {/* Capabilities & Usage 2-col */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-display text-xl font-semibold text-white mb-2">
                Nima qila oladi (Imkoniyatlari)
              </h3>
              <ul className="space-y-2 text-sm text-[#c6ccd6]">
                {entry.capabilities.map((cap, i) => (
                  <li key={i} className="leading-relaxed">
                    — {cap}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-white mb-2">
                Nimada va qayerda ishlatilgan
              </h3>
              <ul className="space-y-2 text-sm text-[#c6ccd6]">
                {entry.usedIn.map((u, i) => (
                  <li key={i} className="leading-relaxed">
                    — {u}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Quick switcher across all 20 models */}
          <div className="pt-4 border-t border-white/10">
            <h3 className="font-display text-lg font-semibold text-white mb-2">
              Boshqa qurol tarixini tanlang
            </h3>
            <div className="flex items-center gap-1.5 flex-wrap">
              {WEAPONS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onSelectWeapon(w)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    w.id === weapon.id
                      ? 'bg-[#e59b2d] text-[#111318]'
                      : 'bg-white/6 text-[#b4bcc8] hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {w.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
