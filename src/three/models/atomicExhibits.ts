import * as THREE from 'three';
import type { WeaponMaterials } from '../materials';
import {
  type BuiltWeaponModel,
  addBox,
  addCyl,
  createPart,
  finalizeModel,
  registerPart,
  tagPartMesh,
} from './types';

/**
 * Historical Museum Exterior & Non-Actionable Conceptual Exhibits.
 * These models show strictly external silhouettes and abstract colored museum volume blocks
 * for historical education — zero technical blueprints or actionable weapon schematics.
 */

export function buildLittleBoy(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
  };

  // Main cylindrical historical steel body casing
  const casing = createPart('casing', [0, 0, 0]);
  addCyl(casing.group, 0.22, 0.22, 1.05, mats.atomicOlive, 0.05, 0.08, 0, 0, 0, Math.PI / 2, 32);
  // Subtle structural rings
  [-0.36, -0.05, 0.28, 0.56].forEach((rx) => {
    addCyl(casing.group, 0.232, 0.232, 0.042, mats.steelDark, rx, 0.08, 0, 0, 0, Math.PI / 2, 32);
  });
  registerPart(model, casing);

  // Aerodynamic nose fairing
  const nose = createPart('nose_fairing', [0.52, 0, 0]);
  const noseGeo = new THREE.SphereGeometry(0.22, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2);
  noseGeo.rotateZ(-Math.PI / 2);
  const noseMesh = new THREE.Mesh(noseGeo, mats.atomicOlive);
  noseMesh.position.set(0.575, 0.08, 0);
  tagPartMesh(noseMesh, 'nose_fairing');
  nose.group.add(noseMesh);
  // Four small historical external museum sensor studs
  [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].forEach((ang) => {
    addCyl(
      nose.group,
      0.014,
      0.018,
      0.06,
      mats.steelMachined,
      0.66,
      0.08 + Math.cos(ang) * 0.17,
      Math.sin(ang) * 0.17,
      0,
      0,
      Math.PI / 2,
      12
    );
  });
  registerPart(model, nose);

  // Riveted box tail stabilizer fins
  const tail = createPart('tail_fins', [-0.58, 0, 0]);
  addCyl(tail.group, 0.22, 0.18, 0.34, mats.atomicOlive, -0.64, 0.08, 0, 0, 0, Math.PI / 2, 28);
  // Box shroud plates around tail
  addBox(tail.group, 0.32, 0.44, 0.018, mats.atomicOlive, -0.78, 0.08, 0.22);
  addBox(tail.group, 0.32, 0.44, 0.018, mats.atomicOlive, -0.78, 0.08, -0.22);
  addBox(tail.group, 0.32, 0.018, 0.44, mats.atomicOlive, -0.78, 0.3, 0);
  addBox(tail.group, 0.32, 0.018, 0.44, mats.atomicOlive, -0.78, -0.14, 0);
  // Cross internal struts
  addBox(tail.group, 0.28, 0.42, 0.018, mats.steelDark, -0.77, 0.08, 0);
  addBox(tail.group, 0.28, 0.018, 0.42, mats.steelDark, -0.77, 0.08, 0);
  registerPart(model, tail);

  // Suspension lugs (top)
  const lugs = createPart('suspension_lugs', [0, 0.32, 0]);
  addBox(lugs.group, 0.09, 0.055, 0.04, mats.steelMachined, -0.14, 0.32, 0);
  addBox(lugs.group, 0.09, 0.055, 0.04, mats.steelMachined, 0.22, 0.32, 0);
  registerPart(model, lugs);

  // Abstract conceptual museum zones (non-actionable visual metaphor)
  const zoneFront = createPart('inner_zone_front', [0.22, 0.36, 0.28]);
  addCyl(zoneFront.group, 0.125, 0.125, 0.32, mats.zoneAmber, 0.28, 0.08, 0, 0, 0, Math.PI / 2, 24, true);
  registerPart(model, zoneFront);

  const zoneRear = createPart('inner_zone_rear', [-0.22, 0.36, -0.28]);
  addCyl(zoneRear.group, 0.115, 0.115, 0.32, mats.zoneCyan, -0.18, 0.08, 0, 0, 0, Math.PI / 2, 24, true);
  registerPart(model, zoneRear);

  return finalizeModel(model);
}

export function buildFatMan(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
  };

  // Elliptical teardrop yellow museum casing
  const hull = createPart('hull', [0, 0, 0]);
  const sphereGeo = new THREE.SphereGeometry(0.42, 36, 28);
  sphereGeo.scale(1.38, 1.0, 1.0);
  const hullMesh = new THREE.Mesh(sphereGeo, mats.atomicYellow);
  hullMesh.position.set(0.08, 0.14, 0);
  tagPartMesh(hullMesh, 'hull');
  hull.group.add(hullMesh);
  registerPart(model, hull);

  // Bolted equatorial seam ring
  const ring = createPart('equator_ring', [0, 0.38, 0]);
  addCyl(ring.group, 0.436, 0.436, 0.056, mats.steelDark, 0.08, 0.14, 0, 0, 0, Math.PI / 2, 36);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    addCyl(
      ring.group,
      0.012,
      0.012,
      0.08,
      mats.steelMachined,
      0.08,
      0.14 + Math.cos(a) * 0.435,
      Math.sin(a) * 0.435,
      0,
      0,
      Math.PI / 2,
      10
    );
  }
  registerPart(model, ring);

  // Box aluminum tail shroud
  const tail = createPart('tail_shroud', [-0.62, 0, 0]);
  addBox(tail.group, 0.44, 0.68, 0.024, mats.atomicYellow, -0.68, 0.14, 0.34);
  addBox(tail.group, 0.44, 0.68, 0.024, mats.atomicYellow, -0.68, 0.14, -0.34);
  addBox(tail.group, 0.44, 0.024, 0.68, mats.atomicYellow, -0.68, 0.48, 0);
  addBox(tail.group, 0.44, 0.024, 0.68, mats.atomicYellow, -0.68, -0.2, 0);
  // Diagonal black historical stripes
  addBox(tail.group, 0.45, 0.12, 0.028, mats.steelDark, -0.68, 0.14, 0.34);
  addBox(tail.group, 0.45, 0.12, 0.028, mats.steelDark, -0.68, 0.14, -0.34);
  addBox(tail.group, 0.38, 0.64, 0.02, mats.steelDark, -0.66, 0.14, 0);
  addBox(tail.group, 0.38, 0.02, 0.64, mats.steelDark, -0.66, 0.14, 0);
  registerPart(model, tail);

  // Nose cap dome
  const nose = createPart('nose_cap', [0.46, 0, 0]);
  addCyl(nose.group, 0.14, 0.18, 0.08, mats.steelDark, 0.65, 0.14, 0, 0, 0, Math.PI / 2, 24);
  [0, Math.PI / 2, Math.PI, -Math.PI / 2].forEach((a) => {
    addCyl(
      nose.group,
      0.01,
      0.01,
      0.16,
      mats.steelMachined,
      0.56,
      0.14 + Math.cos(a) * 0.31,
      Math.sin(a) * 0.31,
      a,
      0,
      0,
      10
    );
  });
  registerPart(model, nose);

  // Abstract conceptual museum sphere (non-actionable visual metaphor)
  const sphere = createPart('inner_sphere', [0, 0.56, 0.36]);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), mats.zoneAmber);
  inner.position.set(0.08, 0.14, 0);
  tagPartMesh(inner, 'inner_sphere', true);
  sphere.group.add(inner);
  registerPart(model, sphere);

  return finalizeModel(model);
}

export function buildTsarBomba(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
  };

  // Massive silver-gray cylindrical exterior hull
  const hull = createPart('main_hull', [0, 0, 0]);
  addCyl(hull.group, 0.34, 0.34, 1.48, mats.atomicSilver, 0.06, 0.12, 0, 0, 0, Math.PI / 2, 36);
  // Subtle structural seam rings
  [-0.5, -0.1, 0.32, 0.72].forEach((rx) => {
    addCyl(hull.group, 0.352, 0.352, 0.036, mats.steelDark, rx, 0.12, 0, 0, 0, Math.PI / 2, 36);
  });
  // Orange stripe historical test marking
  addCyl(hull.group, 0.346, 0.346, 0.08, mats.zoneAmber, 0.15, 0.12, 0, 0, 0, Math.PI / 2, 36);
  registerPart(model, hull);

  // Rounded aerodynamic nose cone
  const nose = createPart('nose_cone', [0.64, 0, 0]);
  const noseGeo = new THREE.SphereGeometry(0.34, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  noseGeo.scale(1, 1.35, 1);
  noseGeo.rotateZ(-Math.PI / 2);
  const noseMesh = new THREE.Mesh(noseGeo, mats.atomicSilver);
  noseMesh.position.set(0.8, 0.12, 0);
  tagPartMesh(noseMesh, 'nose_cone');
  nose.group.add(noseMesh);
  registerPart(model, nose);

  // Parachute compartment tail cone
  const tailCone = createPart('tail_cone', [-0.62, 0, 0]);
  addCyl(tailCone.group, 0.34, 0.24, 0.42, mats.atomicSilver, -0.89, 0.12, 0, 0, 0, Math.PI / 2, 32);
  registerPart(model, tailCone);

  // Four stabilizing cross fins
  const fins = createPart('fins', [-0.88, 0.24, 0]);
  addBox(fins.group, 0.46, 0.92, 0.026, mats.atomicSilver, -1.02, 0.12, 0);
  addBox(fins.group, 0.46, 0.026, 0.92, mats.atomicSilver, -1.02, 0.12, 0);
  addBox(fins.group, 0.12, 0.94, 0.03, mats.steelDark, -1.22, 0.12, 0);
  addBox(fins.group, 0.12, 0.03, 0.94, mats.steelDark, -1.22, 0.12, 0);
  registerPart(model, fins);

  // Abstract conceptual museum internal block (non-actionable)
  const stage = createPart('inner_stage', [0, 0.62, 0.38]);
  addCyl(stage.group, 0.19, 0.19, 0.82, mats.zoneCyan, 0.05, 0.12, 0, 0, 0, Math.PI / 2, 24, true);
  registerPart(model, stage);

  return finalizeModel(model);
}
