export const LOCAL_WEAPON_PHOTOS: Record<string, string> = {
  ak47: '/src/assets/images/real_photo_ak47_1798094166932.jpg',
  m4a1: '/src/assets/images/real_photo_m4a1_1798094167848.jpg',
  svd: '/src/assets/images/real_photo_svd_1798094169827.jpg',
  awp: '/src/assets/images/real_photo_awp_1798094168555.jpg',
  rpg7: '/src/assets/images/real_photo_rpg7_1798094168844.jpg',
  tsar_bomba: '/src/assets/images/real_photo_tsar_bomba_1798094170343.jpg',
};

const WIKI_ARTICLE_TITLES: Record<string, string> = {
  ak47: 'AK-47',
  ak74m: 'AK-74',
  m4a1: 'M4_carbine',
  mp5: 'Heckler_%26_Koch_MP5',
  scarh: 'FN_SCAR',
  pkm: 'PK_machine_gun',
  uzi: 'Uzi',
  glock17: 'Glock',
  deagle: 'Desert_Eagle',
  m9: 'Beretta_M9',
  svd: 'Dragunov_sniper_rifle',
  awp: 'Accuracy_International_Arctic_Warfare',
  m82: 'Barrett_M82',
  m870: 'Remington_Model_870',
  rpg7: 'RPG-7',
  m2hb: 'M2_Browning',
  javelin: 'FGM-148_Javelin',
  little_boy: 'Little_Boy',
  fat_man: 'Fat_Man',
  tsar_bomba: 'Tsar_Bomba',
};

export interface ResolvedWeaponPhoto {
  url: string;
  source: 'museum' | 'archive';
}

const photoCache = new Map<string, ResolvedWeaponPhoto | null>();

export async function resolveRealWeaponPhoto(
  weaponId: string
): Promise<ResolvedWeaponPhoto | null> {
  if (LOCAL_WEAPON_PHOTOS[weaponId]) {
    return { url: LOCAL_WEAPON_PHOTOS[weaponId], source: 'museum' };
  }

  if (photoCache.has(weaponId)) {
    return photoCache.get(weaponId) ?? null;
  }

  const title = WIKI_ARTICLE_TITLES[weaponId];
  if (!title) return null;

  try {
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${title}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) {
      photoCache.set(weaponId, null);
      return null;
    }
    const data = (await res.json()) as {
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    const url = data.thumbnail?.source ?? data.originalimage?.source ?? null;
    if (!url) {
      photoCache.set(weaponId, null);
      return null;
    }
    const result: ResolvedWeaponPhoto = { url, source: 'archive' };
    photoCache.set(weaponId, result);
    return result;
  } catch {
    photoCache.set(weaponId, null);
    return null;
  }
}
