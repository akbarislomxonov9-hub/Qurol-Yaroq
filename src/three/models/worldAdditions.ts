import * as THREE from 'three';
import type { WeaponMaterials } from '../materials';
import {
  type BuiltWeaponModel,
  addBox,
  addCyl,
  addExtrude,
  createPart,
  finalizeModel,
  registerPart,
  tagPartMesh,
} from './types';

export function buildPKM(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.11,
    magHomeY: 0,
  };

  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.34, 0.068, 0.056, mats.receiverSteel, -0.02, 0.016, 0);
  addBox(receiver.group, 0.075, 0.006, 0.016, mats.steelDark, -0.08, -0.044, 0);
  registerPart(model, receiver);

  const topCover = createPart('top_cover', [0, 0.24, 0], [0, 0, 0.22]);
  addBox(topCover.group, 0.3, 0.028, 0.054, mats.steelDark, -0.01, 0.062, 0);
  // Carry handle attached forward
  addCyl(topCover.group, 0.005, 0.005, 0.08, mats.steelMachined, 0.26, 0.095, 0);
  addBox(topCover.group, 0.09, 0.014, 0.016, mats.woodAK, 0.26, 0.115, 0);
  registerPart(model, topCover);

  const bolt = createPart('bolt_carrier', [0.04, 0.14, 0.18]);
  addBox(bolt.group, 0.17, 0.032, 0.034, mats.steelMachined, 0.01, 0.036, 0, 0, 0, 0, true);
  addCyl(bolt.group, 0.006, 0.006, 0.038, mats.steelDark, 0.08, 0.036, 0.04, Math.PI / 2, 0, 0, 10, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  const barrel = createPart('barrel', [0.36, 0.02, 0]);
  addCyl(barrel.group, 0.013, 0.017, 0.66, mats.barrelMetal, 0.45, 0.046, 0);
  addCyl(barrel.group, 0.016, 0.012, 0.078, mats.steelDark, 0.8, 0.046, 0);
  // Gas tube beneath
  addCyl(barrel.group, 0.011, 0.011, 0.4, mats.steelDark, 0.32, 0.012, 0);
  addBox(barrel.group, 0.024, 0.062, 0.022, mats.steelDark, 0.72, 0.075, 0);
  registerPart(model, barrel);

  // Large 100-round ammo box hanging beneath receiver
  const ammoBox = createPart('ammo_box', [0.04, -0.32, 0.08]);
  addBox(ammoBox.group, 0.155, 0.17, 0.088, mats.polymerOlive, 0.06, -0.095, 0.02);
  addBox(ammoBox.group, 0.16, 0.016, 0.094, mats.steelDark, 0.06, -0.01, 0.02);
  // Brass belt strip detail feeding into receiver
  for (let i = 0; i < 4; i++) {
    addCyl(ammoBox.group, 0.006, 0.006, 0.056, mats.brass, 0.03 + i * 0.016, 0.016, 0.042, 0, Math.PI / 2, Math.PI / 2, 8);
  }
  registerPart(model, ammoBox);
  model.magazineGroup = ammoBox.group;

  // Bipod legs
  const bipod = createPart('bipod', [0.22, -0.26, 0]);
  addCyl(bipod.group, 0.007, 0.006, 0.24, mats.steelDark, 0.56, -0.085, 0.09, 0.65, 0, 0, 12);
  addCyl(bipod.group, 0.007, 0.006, 0.24, mats.steelDark, 0.56, -0.085, -0.09, -0.65, 0, 0, 12);
  registerPart(model, bipod);

  // Skeleton wooden stock
  const stock = createPart('stock', [-0.36, 0, 0]);
  addBox(stock.group, 0.28, 0.028, 0.04, mats.woodAK, -0.32, 0.03, 0);
  addBox(stock.group, 0.27, 0.028, 0.038, mats.woodAK, -0.32, -0.085, 0, 0, 0, 0.18);
  addBox(stock.group, 0.04, 0.15, 0.042, mats.woodAK, -0.46, -0.03, 0);
  addBox(stock.group, 0.014, 0.155, 0.044, mats.steelDark, -0.484, -0.03, 0);
  registerPart(model, stock);

  const trigger = createPart('trigger_group', [-0.06, -0.2, -0.06]);
  addExtrude(
    trigger.group,
    [
      [-0.105, -0.018],
      [-0.068, -0.018],
      [-0.105, -0.135],
      [-0.145, -0.13],
    ],
    0.032,
    mats.polymerBlack,
    0.005,
    0,
    0,
    -0.016,
    true
  );
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildUzi(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.075,
    magHomeY: 0,
  };

  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.28, 0.064, 0.042, mats.receiverSteel, 0.02, 0.03, 0);
  addBox(receiver.group, 0.062, 0.006, 0.016, mats.steelDark, -0.01, -0.026, 0);
  // Handguard front grips
  addBox(receiver.group, 0.088, 0.038, 0.046, mats.polymerBlack, 0.11, 0.018, 0);
  registerPart(model, receiver);

  const topCover = createPart('top_cover', [0, 0.18, 0]);
  addBox(topCover.group, 0.26, 0.018, 0.04, mats.steelDark, 0.02, 0.068, 0);
  addBox(topCover.group, 0.024, 0.018, 0.024, mats.steelMachined, -0.02, 0.084, 0);
  registerPart(model, topCover);

  const bolt = createPart('bolt_carrier', [0.02, 0.12, 0.14]);
  addBox(bolt.group, 0.15, 0.042, 0.032, mats.steelMachined, 0.03, 0.032, 0, 0, 0, 0, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  const barrel = createPart('barrel', [0.24, 0, 0]);
  addCyl(barrel.group, 0.011, 0.012, 0.26, mats.barrelMetal, 0.24, 0.042, 0);
  addCyl(barrel.group, 0.017, 0.017, 0.028, mats.steelDark, 0.17, 0.042, 0);
  registerPart(model, barrel);

  // Center grip / magwell
  const grip = createPart('grip', [0, -0.14, 0.08]);
  addBox(grip.group, 0.056, 0.135, 0.04, mats.polymerBlack, -0.04, -0.062, 0);
  registerPart(model, grip);

  // Straight 32-round magazine inside grip
  const mag = createPart('magazine', [0, -0.32, 0]);
  addBox(mag.group, 0.038, 0.22, 0.024, mats.steelDark, -0.04, -0.135, 0);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  // Folding metal strut stock
  const stock = createPart('stock', [-0.28, 0, 0]);
  addBox(stock.group, 0.24, 0.012, 0.028, mats.steelMachined, -0.23, 0.035, 0);
  addBox(stock.group, 0.016, 0.11, 0.032, mats.steelDark, -0.35, -0.015, 0);
  registerPart(model, stock);

  const trigger = createPart('trigger_group', [0.02, -0.1, 0.12]);
  addBox(trigger.group, 0.008, 0.024, 0.008, mats.steelMachined, -0.004, -0.01, 0, 0, 0, 0.2, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildBerettaM9(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.06,
    magHomeY: 0,
  };

  const frame = createPart('frame', [0, 0, 0]);
  addBox(frame.group, 0.26, 0.032, 0.034, mats.steelDark, 0.03, 0.032, 0);
  addExtrude(
    frame.group,
    [
      [-0.095, 0.03],
      [-0.018, 0.03],
      [-0.055, -0.125],
      [-0.128, -0.118],
    ],
    0.036,
    mats.rubberGrip,
    0.006
  );
  addBox(frame.group, 0.072, 0.007, 0.016, mats.steelDark, 0.025, -0.014, 0);
  registerPart(model, frame);

  // Iconic open-top cutaway slide
  const slide = createPart('slide', [-0.04, 0.14, 0]);
  addBox(slide.group, 0.09, 0.036, 0.036, mats.receiverSteel, -0.055, 0.072, 0);
  addBox(slide.group, 0.055, 0.036, 0.036, mats.receiverSteel, 0.125, 0.072, 0);
  // Side bridge rails keeping top open
  addBox(slide.group, 0.12, 0.016, 0.007, mats.receiverSteel, 0.04, 0.062, 0.015);
  addBox(slide.group, 0.12, 0.016, 0.007, mats.receiverSteel, 0.04, 0.062, -0.015);
  registerPart(model, slide);
  model.slideGroup = slide.group;

  // Exposed silver barrel showing through open slide top
  const barrel = createPart('barrel', [0.18, 0.2, 0.06]);
  addCyl(barrel.group, 0.01, 0.01, 0.215, mats.chrome, 0.095, 0.076, 0, 0, 0, Math.PI / 2, 18, true);
  registerPart(model, barrel);

  const spring = createPart('recoil_spring', [0.18, 0.04, -0.08]);
  addCyl(spring.group, 0.005, 0.005, 0.13, mats.steelMachined, 0.09, 0.05, 0, 0, 0, Math.PI / 2, 10, true);
  registerPart(model, spring);

  const mag = createPart('magazine', [-0.04, -0.22, 0]);
  addBox(mag.group, 0.048, 0.145, 0.026, mats.steelDark, -0.068, -0.058, 0, 0, 0, -0.22);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  const trigger = createPart('trigger_group', [0.02, -0.08, 0.08]);
  addBox(trigger.group, 0.01, 0.028, 0.008, mats.steelMachined, 0.016, 0.006, 0, 0, 0, 0.24, true);
  addBox(trigger.group, 0.018, 0.022, 0.01, mats.steelDark, -0.1, 0.064, 0, 0, 0, 0.4, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildBarrettM82(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.13,
    magHomeY: 0,
  };

  // Massive lower receiver chassis (core)
  const lower = createPart('lower_receiver', [0, 0, 0]);
  addBox(lower.group, 0.68, 0.054, 0.054, mats.steelDark, -0.12, 0.008, 0);
  addBox(lower.group, 0.022, 0.125, 0.058, mats.rubberGrip, -0.47, -0.012, 0);
  registerPart(model, lower);

  const upper = createPart('upper_receiver', [0, 0.22, 0]);
  addBox(upper.group, 0.64, 0.048, 0.052, mats.receiverSteel, -0.08, 0.056, 0);
  // Full-length Picatinny rail
  for (let x = -0.34; x <= 0.2; x += 0.03) {
    addBox(upper.group, 0.016, 0.01, 0.03, mats.steelDark, x, 0.085, 0);
  }
  registerPart(model, upper);

  const bolt = createPart('bolt_carrier', [-0.14, 0.16, 0.18]);
  addCyl(bolt.group, 0.016, 0.016, 0.22, mats.chrome, 0.02, 0.054, 0, 0, 0, Math.PI / 2, 16, true);
  addCyl(bolt.group, 0.007, 0.007, 0.046, mats.steelMachined, 0.08, 0.054, 0.042, Math.PI / 2, 0, 0, 10, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  // Heavy fluted barrel + giant arrowhead .50 cal muzzle brake
  const barrel = createPart('barrel', [0.42, 0, 0]);
  addCyl(barrel.group, 0.018, 0.024, 0.72, mats.barrelMetal, 0.56, 0.054, 0);
  addBox(barrel.group, 0.14, 0.068, 0.048, mats.steelDark, 0.96, 0.054, 0);
  addBox(barrel.group, 0.026, 0.048, 0.054, mats.barrelMetal, 0.935, 0.054, 0);
  addBox(barrel.group, 0.026, 0.048, 0.054, mats.barrelMetal, 0.985, 0.054, 0);
  registerPart(model, barrel);

  // Big tactical scope
  const scope = createPart('scope', [0, 0.34, -0.06]);
  addBox(scope.group, 0.032, 0.052, 0.04, mats.steelDark, -0.1, 0.115, 0);
  addBox(scope.group, 0.032, 0.052, 0.04, mats.steelDark, 0.06, 0.115, 0);
  addCyl(scope.group, 0.022, 0.022, 0.38, mats.steelDark, -0.02, 0.145, 0);
  addCyl(scope.group, 0.036, 0.022, 0.09, mats.steelDark, 0.2, 0.145, 0);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.008, 20), mats.glassLens);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.245, 0.145, 0);
  tagPartMesh(lens, 'scope');
  scope.group.add(lens);
  registerPart(model, scope);

  const bipod = createPart('bipod', [0.28, -0.28, 0]);
  addCyl(bipod.group, 0.01, 0.009, 0.28, mats.steelDark, 0.28, -0.125, 0.11, 0.62, 0, 0, 12);
  addCyl(bipod.group, 0.01, 0.009, 0.28, mats.steelDark, 0.28, -0.125, -0.11, -0.62, 0, 0, 12);
  registerPart(model, bipod);

  // Oversized .50 BMG box magazine
  const mag = createPart('magazine', [0.04, -0.32, 0]);
  addBox(mag.group, 0.145, 0.19, 0.042, mats.steelDark, 0.04, -0.11, 0);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  const trigger = createPart('trigger_group', [-0.08, -0.2, 0.08]);
  addExtrude(
    trigger.group,
    [
      [-0.18, -0.018],
      [-0.14, -0.018],
      [-0.18, -0.14],
      [-0.225, -0.135],
    ],
    0.034,
    mats.polymerBlack,
    0.005,
    0,
    0,
    -0.017,
    true
  );
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildM2Browning(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.11,
    magHomeY: 0,
  };

  // Massive rectangular steel receiver
  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.54, 0.11, 0.095, mats.receiverSteel, -0.02, 0.08, 0);
  addBox(receiver.group, 0.52, 0.024, 0.09, mats.steelDark, -0.02, 0.142, 0);
  registerPart(model, receiver);

  // Perforated barrel cooling jacket
  const jacket = createPart('barrel_jacket', [0.22, 0.14, 0]);
  addCyl(jacket.group, 0.038, 0.038, 0.34, mats.steelDark, 0.42, 0.08, 0, 0, 0, Math.PI / 2, 20);
  for (let i = 0; i < 4; i++) {
    addCyl(jacket.group, 0.04, 0.04, 0.016, mats.barrelMetal, 0.3 + i * 0.08, 0.08, 0, 0, 0, Math.PI / 2, 20);
  }
  registerPart(model, jacket);

  // Heavy .50 barrel
  const barrel = createPart('barrel', [0.46, 0, 0]);
  addCyl(barrel.group, 0.019, 0.025, 0.72, mats.barrelMetal, 0.62, 0.08, 0);
  registerPart(model, barrel);

  const bolt = createPart('bolt_carrier', [0.06, 0.22, 0.16]);
  addBox(bolt.group, 0.26, 0.056, 0.056, mats.steelMachined, 0.02, 0.085, 0, 0, 0, 0, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  // Iconic dual rear spade grips + thumb butterfly trigger
  const grips = createPart('spade_grips', [-0.34, 0, 0]);
  addBox(grips.group, 0.036, 0.115, 0.18, mats.steelDark, -0.32, 0.08, 0);
  addCyl(grips.group, 0.016, 0.016, 0.125, mats.rubberGrip, -0.36, 0.08, 0.09, 0, 0, 0, 12);
  addCyl(grips.group, 0.016, 0.016, 0.125, mats.rubberGrip, -0.36, 0.08, -0.09, 0, 0, 0, 12);
  addBox(grips.group, 0.024, 0.042, 0.042, mats.brass, -0.345, 0.08, 0, 0, 0, 0, true);
  registerPart(model, grips);
  model.triggerGroup = grips.group;

  // Side ammo can (50-round belt)
  const ammo = createPart('ammo_box', [0, -0.18, -0.22]);
  addBox(ammo.group, 0.22, 0.19, 0.12, mats.polymerOlive, 0.02, 0.0, -0.14);
  for (let i = 0; i < 4; i++) {
    addCyl(ammo.group, 0.008, 0.008, 0.068, mats.brass, -0.02 + i * 0.022, 0.1, -0.075, 0, Math.PI / 2, Math.PI / 2, 10);
  }
  registerPart(model, ammo);
  model.magazineGroup = ammo.group;

  // Heavy tripod mount
  const tripod = createPart('tripod', [0, -0.34, 0]);
  addBox(tripod.group, 0.12, 0.14, 0.12, mats.steelDark, 0.0, -0.06, 0);
  addCyl(tripod.group, 0.018, 0.018, 0.56, mats.steelDark, 0.26, -0.26, 0, 0, 0, 0.92, 12);
  addCyl(tripod.group, 0.018, 0.018, 0.58, mats.steelDark, -0.22, -0.26, 0.22, -0.68, 0, -0.6, 12);
  addCyl(tripod.group, 0.018, 0.018, 0.58, mats.steelDark, -0.22, -0.26, -0.22, 0.68, 0, -0.6, 12);
  registerPart(model, tripod);

  return finalizeModel(model);
}

export function buildJavelin(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    warheadHomeX: 0,
  };

  // Launch container tube (core)
  const tube = createPart('launch_tube', [0, 0, 0]);
  addCyl(tube.group, 0.092, 0.092, 1.08, mats.polymerOlive, 0.0, 0.06, 0, 0, 0, Math.PI / 2, 24);
  registerPart(model, tube);

  // Protective foam end caps
  const frontCap = createPart('front_cap', [0.36, 0, 0]);
  addCyl(frontCap.group, 0.125, 0.118, 0.16, mats.rubberGrip, 0.58, 0.06, 0, 0, 0, Math.PI / 2, 24);
  registerPart(model, frontCap);

  const rearCap = createPart('rear_cap', [-0.38, 0, 0]);
  addCyl(rearCap.group, 0.122, 0.128, 0.18, mats.rubberGrip, -0.58, 0.06, 0, 0, 0, Math.PI / 2, 24);
  registerPart(model, rearCap);

  // CLU Optical Command Launch Unit attached to side
  const clu = createPart('clu', [0.06, -0.06, 0.24]);
  addBox(clu.group, 0.28, 0.21, 0.14, mats.polymerTan, 0.04, 0.04, 0.16);
  addCyl(clu.group, 0.048, 0.048, 0.04, mats.steelDark, 0.18, 0.08, 0.16);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.01, 20), mats.glassLens);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.205, 0.08, 0.16);
  tagPartMesh(lens, 'clu');
  clu.group.add(lens);
  registerPart(model, clu);
  model.triggerGroup = clu.group;

  // Inner missile prop shown when exploded or launched
  const warhead = createPart('warhead', [0.68, 0, 0]);
  addCyl(warhead.group, 0.068, 0.068, 0.68, mats.atomicSilver, 0.1, 0.06, 0, 0, 0, Math.PI / 2, 20, true);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.18, 20), mats.zoneAmber);
  cone.rotation.z = -Math.PI / 2;
  cone.position.set(0.53, 0.06, 0);
  tagPartMesh(cone, 'warhead', true);
  warhead.group.add(cone);
  registerPart(model, warhead);
  model.warheadGroup = warhead.group;

  return finalizeModel(model);
}
