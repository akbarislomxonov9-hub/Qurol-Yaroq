import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import {
  CATEGORY_LABELS,
  WEAPONS,
  type WeaponCategory,
  type WeaponSpec,
} from '../data/weapons';

interface CatalogDrawerProps {
  open: boolean;
  activeWeaponId: string;
  activeCategory: WeaponCategory | 'all';
  onSelectCategory: (cat: WeaponCategory | 'all') => void;
  onSelectWeapon: (weapon: WeaponSpec) => void;
  onClose: () => void;
}

const CATEGORIES: Array<WeaponCategory | 'all'> = [
  'all',
  'avtomat',
  'topponcha',
  'snayper',
  'ogir',
  'atom',
];

const GROUP_ORDER: WeaponCategory[] = [
  'avtomat',
  'topponcha',
  'snayper',
  'ogir',
  'atom',
];

export function CatalogDrawer({
  open,
  activeWeaponId,
  activeCategory,
  onSelectCategory,
  onSelectWeapon,
  onClose,
}: CatalogDrawerProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WEAPONS.filter((w) => {
      if (activeCategory !== 'all' && w.category !== activeCategory) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.subtitle.toLowerCase().includes(q) ||
        w.origin.toLowerCase().includes(q) ||
        w.caliber.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, query]);

  const grouped = useMemo(() => {
    return GROUP_ORDER.map((cat) => ({
      category: cat,
      items: filtered.filter((w) => w.category === cat),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55" onClick={onClose}>
      <aside
        className="w-full max-w-lg h-full bg-[#12161e] border-l border-white/10 flex flex-col text-[#f1f3f5]"
        onClick={(e) => e.stopPropagation()}
        aria-label="Barcha qurollar katalogi"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="font-display text-2xl font-semibold tracking-wide leading-none">
              Barcha qurollar va eksponatlar
            </h2>
            <p className="text-xs text-[#9aa1ad] mt-1">
              Avtomatlar, to‘pponchalar, snayper, og‘ir qurollar va atom tarixi · {filtered.length}/{WEAPONS.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[#b4bcc8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Katalogni yopish"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#8c95a3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Qidirish (AK-47, PKM, Barrett, M2, Tsar...)"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#0c0f14] border border-white/12 rounded-lg text-[#f1f3f5] placeholder-[#6e7785] focus:outline-none focus:border-[#e59b2d]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto arsenal-scroll pb-1">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              const count =
                cat === 'all'
                  ? WEAPONS.length
                  : WEAPONS.filter((w) => w.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#e59b2d] text-[#111318]'
                      : 'bg-white/6 text-[#b4bcc8] hover:bg-white/12 hover:text-white'
                  }`}
                >
                  {cat === 'all' ? 'Barchasi' : CATEGORY_LABELS[cat]} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto arsenal-scroll">
          {grouped.map((group) => (
            <section key={group.category}>
              <div className="sticky top-0 z-10 px-5 py-2 bg-[#0d1118] border-y border-white/8 flex items-center justify-between">
                <h3 className="font-display text-base font-semibold tracking-wider text-[#e59b2d]">
                  {CATEGORY_LABELS[group.category]}
                </h3>
                <span className="font-mono-tech text-[11px] text-[#8f98a6]">
                  {group.items.length} ta model
                </span>
              </div>
              <div className="divide-y divide-white/8">
                {group.items.map((item) => {
                  const isActive = item.id === activeWeaponId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectWeapon(item);
                        onClose();
                      }}
                      className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer flex flex-col gap-1 ${
                        isActive ? 'bg-[#e59b2d]/12' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <span
                          className={`font-display text-xl font-semibold tracking-wide ${
                            isActive ? 'text-[#f0b454]' : 'text-white'
                          }`}
                        >
                          {item.name}
                        </span>
                        <span className="font-mono-tech text-[11px] text-[#8f98a6] whitespace-nowrap shrink-0">
                          {item.year} · {item.origin}
                        </span>
                      </div>
                      <p className="text-xs text-[#a6aeb9] leading-relaxed">
                        {item.subtitle} — {item.description}
                      </p>
                      <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] font-mono-tech text-[#8f98a6] pt-0.5">
                        <span>{item.yieldLabel ?? item.caliber}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.weightKg}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.parts.length} qism</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}

          {filtered.length === 0 && (
            <div className="py-12 px-5 text-center text-sm text-[#8f98a6]">
              Qidiruv bo‘yicha qurol topilmadi.
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
