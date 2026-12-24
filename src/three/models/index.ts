import type { WeaponSpec } from '../../data/weapons';
import type { WeaponMaterials } from '../materials';
import { buildFatMan, buildLittleBoy, buildTsarBomba } from './atomicExhibits';
import { buildAWP, buildDesertEagle, buildGlock17, buildM870, buildRPG7, buildSVD } from './pistolsAndSpecial';
import { buildAK47, buildAK74M, buildM4A1, buildMP5, buildSCARH } from './rifles';
import {
  buildBarrettM82,
  buildBerettaM9,
  buildJavelin,
  buildM2Browning,
  buildPKM,
  buildUzi,
} from './worldAdditions';
import type { BuiltWeaponModel } from './types';

export type { BuiltWeaponModel, PartNode } from './types';

export function buildWeaponModel(weapon: WeaponSpec, mats: WeaponMaterials): BuiltWeaponModel {
  switch (weapon.id) {
    case 'ak47':
      return buildAK47(mats);
    case 'ak74m':
      return buildAK74M(mats);
    case 'm4a1':
      return buildM4A1(mats);
    case 'mp5':
      return buildMP5(mats);
    case 'scarh':
      return buildSCARH(mats);
    case 'pkm':
      return buildPKM(mats);
    case 'uzi':
      return buildUzi(mats);
    case 'svd':
      return buildSVD(mats);
    case 'glock17':
      return buildGlock17(mats);
    case 'deagle':
      return buildDesertEagle(mats);
    case 'm9':
      return buildBerettaM9(mats);
    case 'awp':
      return buildAWP(mats);
    case 'm82':
      return buildBarrettM82(mats);
    case 'm870':
      return buildM870(mats);
    case 'rpg7':
      return buildRPG7(mats);
    case 'm2hb':
      return buildM2Browning(mats);
    case 'javelin':
      return buildJavelin(mats);
    case 'little_boy':
      return buildLittleBoy(mats);
    case 'fat_man':
      return buildFatMan(mats);
    case 'tsar_bomba':
      return buildTsarBomba(mats);
    default:
      return buildAK47(mats);
  }
}
