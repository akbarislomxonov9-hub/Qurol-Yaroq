import * as THREE from 'three';
import type { WeaponMaterials } from '../materials';
import {
  type BuiltWeaponModel,
  addBox,
  addCyl,
  addExtrude,
  addSpringHelix,
  createPart,
  finalizeModel,
  registerPart,
  tagPartMesh,
} from './types';

export function buildGlock17(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.055,
    magHomeY: 0,
  };

  // Polymer frame (core)
  const frame = createPart('frame', [0, 0, 0]);
  addBox(frame.group, 0.25, 0.03, 0.036, mats.polymerBlack, 0.03, 0.035, 0);
  // Grip angled nicely
  addExtrude(
    frame.group,
    [
      [-0.092, 0.032],
      [-0.015, 0.032],
      [-0.055, -0.125],
      [-0.125, -0.118],
    ],
    0.036,
    mats.polymerBlack,
    0.006
  );
  // Trigger guard
  addBox(frame.group, 0.072, 0.007, 0.018, mats.polymerBlack, 0.025, -0.015, 0);
  addBox(frame.group, 0.008, 0.04, 0.018, mats.polymerBlack, 0.058, 0.004, 0);
  // Accessory rail notch
  addBox(frame.group, 0.05, 0.008, 0.032, mats.polymerBlack, 0.115, 0.018, 0);
  registerPart(model, frame);

  // Steel Slide (animated blowback!)
  const slide = createPart('slide', [-0.04, 0.14, 0]);
  addBox(slide.group, 0.265, 0.038, 0.038, mats.receiverSteel, 0.03, 0.074, 0);
  // Slide serrations at back
  for (let i = 0; i < 6; i++) {
    addBox(slide.group, 0.004, 0.03, 0.041, mats.steelDark, -0.088 + i * 0.01, 0.074, 0);
  }
  // Ejection port recess contrast
  addBox(slide.group, 0.042, 0.018, 0.006, mats.steelMachined, 0.02, 0.082, 0.018);
  registerPart(model, slide);
  model.slideGroup = slide.group;

  // Inner barrel
  const barrel = createPart('barrel', [0.16, 0.2, 0.06]);
  addCyl(barrel.group, 0.0095, 0.0095, 0.185, mats.barrelMetal, 0.075, 0.076, 0, 0, 0, Math.PI / 2, 18, true);
  // Chamber lockup block
  addBox(barrel.group, 0.04, 0.024, 0.022, mats.steelMachined, 0.016, 0.074, 0, 0, 0, 0, true);
  registerPart(model, barrel);

  // Recoil spring assembly
  const spring = createPart('recoil_spring', [0.18, 0.05, -0.08]);
  addCyl(spring.group, 0.0045, 0.0045, 0.125, mats.steelDark, 0.095, 0.054, 0, 0, 0, Math.PI / 2, 10, true);
  addSpringHelix(spring.group, 0.035, 0.155, 0.054, 0, 0.007, 12, 0.0018, mats.steelMachined, true);
  registerPart(model, spring);

  // Double-stack magazine
  const mag = createPart('magazine', [-0.04, -0.22, 0]);
  addBox(mag.group, 0.05, 0.15, 0.028, mats.steelDark, -0.068, -0.058, 0, 0, 0, -0.22);
  addBox(mag.group, 0.058, 0.016, 0.038, mats.polymerBlack, -0.088, -0.132, 0, 0, 0, -0.22);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  // Trigger
  const trigger = createPart('trigger_group', [0.02, -0.08, 0.08]);
  addBox(trigger.group, 0.012, 0.03, 0.009, mats.polymerBlack, 0.014, 0.006, 0, 0, 0, 0.22, true);
  addBox(trigger.group, 0.005, 0.022, 0.005, mats.opticGlow, 0.018, 0.006, 0, 0, 0, 0.22, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  // Tritium sights
  const sights = createPart('sights', [0, 0.25, -0.04]);
  addBox(sights.group, 0.014, 0.01, 0.028, mats.steelDark, -0.082, 0.097, 0);
  addBox(sights.group, 0.012, 0.01, 0.01, mats.steelDark, 0.145, 0.097, 0);
  addCyl(sights.group, 0.0025, 0.0025, 0.012, mats.opticGlow, 0.145, 0.098, 0, 0, 0, 0, 8);
  registerPart(model, sights);

  return finalizeModel(model);
}

export function buildDesertEagle(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.07,
    magHomeY: 0,
  };

  // Heavy frame
  const frame = createPart('frame', [0, 0, 0]);
  addBox(frame.group, 0.28, 0.036, 0.044, mats.chrome, 0.02, 0.036, 0);
  addExtrude(
    frame.group,
    [
      [-0.1, 0.034],
      [-0.012, 0.034],
      [-0.055, -0.14],
      [-0.138, -0.13],
    ],
    0.042,
    mats.chrome,
    0.006
  );
  addBox(frame.group, 0.082, 0.008, 0.02, mats.chrome, 0.025, -0.018, 0);
  addBox(frame.group, 0.01, 0.044, 0.02, mats.chrome, 0.062, 0.005, 0);
  registerPart(model, frame);

  // Iconic heavy triangular fixed barrel
  const barrel = createPart('barrel', [0.22, 0.12, 0]);
  addExtrude(
    barrel.group,
    [
      [0.01, 0.056],
      [0.23, 0.056],
      [0.23, 0.105],
      [0.01, 0.105],
    ],
    0.044,
    mats.chrome,
    0.007
  );
  // Dark bore hole accent
  addCyl(barrel.group, 0.012, 0.012, 0.01, mats.barrelMetal, 0.235, 0.082, 0);
  // Weaver top rail
  for (let x = 0.05; x <= 0.2; x += 0.028) {
    addBox(barrel.group, 0.016, 0.008, 0.028, mats.steelDark, x, 0.112, 0);
  }
  registerPart(model, barrel);

  // Rear open-top slide
  const slide = createPart('slide', [-0.14, 0.16, 0]);
  addBox(slide.group, 0.13, 0.046, 0.046, mats.chrome, -0.058, 0.08, 0);
  // Slide rails forward
  addBox(slide.group, 0.1, 0.014, 0.046, mats.chrome, 0.04, 0.06, 0);
  for (let i = 0; i < 7; i++) {
    addBox(slide.group, 0.004, 0.036, 0.049, mats.steelDark, -0.108 + i * 0.011, 0.08, 0);
  }
  registerPart(model, slide);
  model.slideGroup = slide.group;

  // Dual recoil springs
  const spring = createPart('recoil_spring', [0.16, 0.04, -0.09]);
  addSpringHelix(spring.group, 0.02, 0.17, 0.06, 0.011, 0.006, 12, 0.0016, mats.steelMachined, true);
  addSpringHelix(spring.group, 0.02, 0.17, 0.06, -0.011, 0.006, 12, 0.0016, mats.steelMachined, true);
  registerPart(model, spring);

  // Rubber grip wrap
  const grip = createPart('grip', [-0.12, -0.14, 0.1]);
  addExtrude(
    grip.group,
    [
      [-0.105, 0.018],
      [-0.032, 0.018],
      [-0.065, -0.126],
      [-0.136, -0.118],
    ],
    0.048,
    mats.rubberGrip,
    0.005
  );
  registerPart(model, grip);

  // Oversized .50 AE magazine
  const mag = createPart('magazine', [-0.04, -0.24, 0]);
  addBox(mag.group, 0.06, 0.165, 0.032, mats.steelMachined, -0.072, -0.062, 0, 0, 0, -0.23);
  addBox(mag.group, 0.068, 0.016, 0.04, mats.steelDark, -0.092, -0.146, 0, 0, 0, -0.23);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  // Trigger & hammer
  const trigger = createPart('trigger_group', [0.02, -0.09, 0.09]);
  addBox(trigger.group, 0.012, 0.032, 0.01, mats.steelDark, 0.015, 0.006, 0, 0, 0, 0.25, true);
  addBox(trigger.group, 0.02, 0.026, 0.012, mats.steelDark, -0.125, 0.066, 0, 0, 0, 0.4, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildAWP(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.11,
    magHomeY: 0,
  };

  // Olive thumbhole chassis (core)
  const chassis = createPart('chassis', [0, 0, 0]);
  addExtrude(
    chassis.group,
    [
      [-0.5, 0.03],
      [-0.47, -0.088],
      [-0.3, -0.082],
      [-0.22, -0.02],
      [-0.14, -0.02],
      [-0.165, -0.12],
      [-0.21, -0.115],
      [-0.185, -0.012],
      [0.34, 0.0],
      [0.36, 0.038],
      [-0.5, 0.038],
    ],
    0.044,
    mats.polymerOlive,
    0.006
  );
  // Rubber buttpad
  addBox(chassis.group, 0.018, 0.122, 0.046, mats.rubberGrip, -0.508, -0.028, 0);
  // Trigger guard
  addBox(chassis.group, 0.072, 0.006, 0.018, mats.steelDark, -0.095, -0.034, 0);
  registerPart(model, chassis);

  // Steel receiver
  const receiver = createPart('receiver', [0, 0.14, 0]);
  addBox(receiver.group, 0.24, 0.038, 0.036, mats.receiverSteel, -0.02, 0.056, 0);
  registerPart(model, receiver);

  // Bolt action handle
  const bolt = createPart('bolt', [-0.2, 0.16, 0.14]);
  addCyl(bolt.group, 0.012, 0.012, 0.17, mats.chrome, -0.04, 0.058, 0, 0, 0, Math.PI / 2, 16, true);
  // Handle arm & round knob
  addBox(bolt.group, 0.012, 0.046, 0.01, mats.steelMachined, -0.105, 0.04, 0.028, 0.45, 0, 0, true);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 14), mats.polymerBlack);
  knob.position.set(-0.105, 0.02, 0.044);
  tagPartMesh(knob, 'bolt', true);
  bolt.group.add(knob);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  // Heavy floating barrel with muzzle brake
  const barrel = createPart('barrel', [0.36, 0, 0]);
  addCyl(barrel.group, 0.0135, 0.017, 0.72, mats.barrelMetal, 0.44, 0.056, 0);
  // Blocky muzzle brake
  addBox(barrel.group, 0.072, 0.036, 0.032, mats.steelDark, 0.82, 0.056, 0);
  registerPart(model, barrel);

  // High-magnification optical scope
  const scope = createPart('scope', [0, 0.28, -0.06]);
  // Scope rings
  addBox(scope.group, 0.024, 0.045, 0.034, mats.steelDark, -0.08, 0.095, 0);
  addBox(scope.group, 0.024, 0.045, 0.034, mats.steelDark, 0.05, 0.095, 0);
  // Main tube
  addCyl(scope.group, 0.019, 0.019, 0.34, mats.steelDark, -0.01, 0.125, 0);
  // Objective bell (front)
  addCyl(scope.group, 0.032, 0.019, 0.08, mats.steelDark, 0.19, 0.125, 0);
  // Eyepiece bell (back)
  addCyl(scope.group, 0.019, 0.025, 0.065, mats.steelDark, -0.205, 0.125, 0);
  // Adjustment turrets
  addCyl(scope.group, 0.011, 0.011, 0.024, mats.steelMachined, -0.01, 0.152, 0, 0, 0, 0, 14);
  addCyl(scope.group, 0.011, 0.011, 0.024, mats.steelMachined, -0.01, 0.125, 0.026, Math.PI / 2, 0, 0, 14);
  // Front optical lens
  const fLens = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.006, 20), mats.glassLens);
  fLens.rotation.z = Math.PI / 2;
  fLens.position.set(0.23, 0.125, 0);
  tagPartMesh(fLens, 'scope');
  scope.group.add(fLens);
  registerPart(model, scope);

  // Bipod legs folded forward/angled down
  const bipod = createPart('bipod', [0.24, -0.24, 0]);
  addBox(bipod.group, 0.044, 0.024, 0.044, mats.steelDark, 0.32, -0.008, 0);
  addCyl(bipod.group, 0.007, 0.006, 0.22, mats.steelDark, 0.32, -0.105, 0.082, 0.68, 0, 0, 12);
  addCyl(bipod.group, 0.007, 0.006, 0.22, mats.steelDark, 0.32, -0.105, -0.082, -0.68, 0, 0, 12);
  addCyl(bipod.group, 0.012, 0.012, 0.016, mats.rubberGrip, 0.32, -0.19, 0.155, 0.68, 0, 0, 12);
  addCyl(bipod.group, 0.012, 0.012, 0.016, mats.rubberGrip, 0.32, -0.19, -0.155, -0.68, 0, 0, 12);
  registerPart(model, bipod);

  // Box magazine
  const mag = createPart('magazine', [0.02, -0.26, 0]);
  addBox(mag.group, 0.095, 0.11, 0.032, mats.steelDark, 0.0, -0.056, 0);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  // Cheek pad
  const cheek = createPart('cheek_pad', [-0.14, 0.18, 0.06]);
  addBox(cheek.group, 0.16, 0.028, 0.048, mats.polymerBlack, -0.35, 0.052, 0);
  registerPart(model, cheek);

  // Trigger
  const trigger = createPart('trigger_group', [-0.04, -0.12, 0.08]);
  addBox(trigger.group, 0.008, 0.026, 0.008, mats.steelMachined, -0.095, -0.015, 0, 0, 0, 0.2, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildM870(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.085,
    pumpHomeX: 0,
    magHomeY: 0,
  };

  // Steel receiver
  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.23, 0.068, 0.044, mats.receiverSteel, -0.02, 0.022, 0);
  // Trigger guard
  addBox(receiver.group, 0.066, 0.006, 0.016, mats.steelDark, -0.06, -0.034, 0);
  registerPart(model, receiver);

  // Chrome bolt inside ejection port
  const bolt = createPart('bolt', [0.02, 0.14, 0.16]);
  addBox(bolt.group, 0.085, 0.032, 0.028, mats.chrome, 0.02, 0.034, 0.012, 0, 0, 0, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  // Long 12-gauge barrel
  const barrel = createPart('barrel', [0.34, 0.08, 0]);
  addCyl(barrel.group, 0.015, 0.017, 0.68, mats.barrelMetal, 0.42, 0.045, 0);
  // Bead front sight
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 10, 10), mats.brass);
  bead.position.set(0.745, 0.064, 0);
  tagPartMesh(bead, 'barrel');
  barrel.group.add(bead);
  registerPart(model, barrel);

  // Under-barrel magazine tube
  const magTube = createPart('mag_tube', [0.22, -0.1, 0]);
  addCyl(magTube.group, 0.0135, 0.0135, 0.56, mats.steelDark, 0.36, 0.008, 0);
  addBox(magTube.group, 0.022, 0.056, 0.034, mats.steelDark, 0.61, 0.028, 0);
  registerPart(model, magTube);
  model.magazineGroup = magTube.group;

  // Grooved wooden pump forend (animated!)
  const pump = createPart('pump', [0.1, -0.22, 0.12]);
  addCyl(pump.group, 0.028, 0.028, 0.21, mats.woodWalnut, 0.32, 0.005, 0, 0, 0, Math.PI / 2, 18);
  for (let i = 0; i < 8; i++) {
    addCyl(pump.group, 0.0295, 0.0295, 0.008, mats.woodAK, 0.235 + i * 0.024, 0.005, 0, 0, 0, Math.PI / 2, 18);
  }
  registerPart(model, pump);
  model.pumpGroup = pump.group;

  // Classic walnut stock
  const stock = createPart('stock', [-0.36, 0, 0]);
  addExtrude(
    stock.group,
    [
      [-0.13, 0.038],
      [-0.22, 0.002],
      [-0.47, -0.025],
      [-0.49, -0.145],
      [-0.45, -0.148],
      [-0.21, -0.072],
      [-0.13, -0.012],
    ],
    0.04,
    mats.woodWalnut,
    0.007
  );
  addBox(stock.group, 0.016, 0.126, 0.042, mats.rubberGrip, -0.488, -0.085, 0, 0, 0, -0.15);
  registerPart(model, stock);

  // Trigger
  const trigger = createPart('trigger_group', [-0.04, -0.14, 0.08]);
  addBox(trigger.group, 0.01, 0.028, 0.009, mats.steelMachined, -0.06, -0.015, 0, 0, 0, 0.22, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildRPG7(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    warheadHomeX: 0,
  };

  // Launch tube + rear flared exhaust venturi
  const tube = createPart('tube', [0, 0, 0]);
  addCyl(tube.group, 0.029, 0.029, 0.92, mats.steelDark, -0.02, 0.04, 0);
  // Flared rear cone
  addCyl(tube.group, 0.066, 0.03, 0.2, mats.steelDark, -0.56, 0.04, 0);
  addCyl(tube.group, 0.068, 0.068, 0.025, mats.steelMachined, -0.66, 0.04, 0);
  // Front collar
  addCyl(tube.group, 0.035, 0.035, 0.04, mats.steelMachined, 0.44, 0.04, 0);
  registerPart(model, tube);

  // Wooden heat shield wrap
  const shield = createPart('heat_shield', [-0.08, 0.16, 0.12]);
  addCyl(shield.group, 0.041, 0.041, 0.34, mats.woodAK, -0.1, 0.04, 0);
  addCyl(shield.group, 0.043, 0.043, 0.016, mats.steelMachined, 0.04, 0.04, 0);
  addCyl(shield.group, 0.043, 0.043, 0.016, mats.steelMachined, -0.24, 0.04, 0);
  registerPart(model, shield);

  // PG-7V Warhead assembly (flies forward when fired!)
  const warhead = createPart('warhead', [0.38, 0, 0]);
  // Connecting tail shaft
  addCyl(warhead.group, 0.02, 0.02, 0.24, mats.steelDark, 0.46, 0.04, 0);
  // Main bulged warhead body via LatheGeometry
  const profile = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.056, 0.065),
    new THREE.Vector2(0.064, 0.125),
    new THREE.Vector2(0.046, 0.2),
    new THREE.Vector2(0.014, 0.29),
    new THREE.Vector2(0.014, 0.36),
    new THREE.Vector2(0.008, 0.38),
  ];
  const warheadGeo = new THREE.LatheGeometry(profile, 24);
  warheadGeo.rotateZ(-Math.PI / 2);
  const wMesh = new THREE.Mesh(warheadGeo, mats.warheadGreen);
  wMesh.position.set(0.49, 0.04, 0);
  tagPartMesh(wMesh, 'warhead');
  warhead.group.add(wMesh);
  // Metallic nose cap
  addCyl(warhead.group, 0.008, 0.014, 0.04, mats.steelMachined, 0.87, 0.04, 0);
  registerPart(model, warhead);
  model.warheadGroup = warhead.group;

  // Dual grips & trigger
  const grips = createPart('grips', [0.06, -0.22, 0]);
  addExtrude(
    grips.group,
    [
      [0.14, 0.01],
      [0.18, 0.01],
      [0.16, -0.11],
      [0.12, -0.105],
    ],
    0.028,
    mats.woodAK,
    0.004
  );
  addExtrude(
    grips.group,
    [
      [-0.08, 0.01],
      [-0.04, 0.01],
      [-0.06, -0.105],
      [-0.1, -0.1],
    ],
    0.028,
    mats.woodAK,
    0.004
  );
  registerPart(model, grips);
  model.triggerGroup = grips.group;

  // PGO-7 Optical sight (left side offset)
  const optic = createPart('optic', [0, 0.2, -0.16]);
  addBox(optic.group, 0.036, 0.068, 0.032, mats.steelDark, 0.05, 0.08, -0.048);
  addCyl(optic.group, 0.02, 0.02, 0.14, mats.steelDark, 0.05, 0.115, -0.062);
  addCyl(optic.group, 0.024, 0.024, 0.03, mats.rubberGrip, -0.025, 0.115, -0.062);
  registerPart(model, optic);

  // Backup iron sights
  const sights = createPart('sights', [0.1, 0.24, 0.08]);
  addBox(sights.group, 0.012, 0.085, 0.012, mats.steelDark, 0.36, 0.105, 0);
  addBox(sights.group, 0.012, 0.065, 0.012, mats.steelDark, 0.12, 0.095, 0);
  registerPart(model, sights);

  return finalizeModel(model);
}

export function buildSVD(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.105,
    magHomeY: 0,
  };

  // Long milled receiver (core)
  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.34, 0.056, 0.036, mats.receiverSteel, -0.02, 0.015, 0);
  addBox(receiver.group, 0.11, 0.015, 0.008, mats.steelDark, -0.04, 0.028, -0.022);
  addBox(receiver.group, 0.078, 0.005, 0.014, mats.steelDark, -0.06, -0.044, 0);
  registerPart(model, receiver);

  const dust = createPart('dust_cover', [0, 0.22, 0]);
  addBox(dust.group, 0.32, 0.024, 0.034, mats.receiverSteel, -0.01, 0.052, 0);
  registerPart(model, dust);

  const bolt = createPart('bolt_carrier', [0.06, 0.14, 0.16]);
  addCyl(bolt.group, 0.011, 0.011, 0.18, mats.chrome, 0.01, 0.044, 0.006, 0, 0, Math.PI / 2, 16, true);
  addCyl(bolt.group, 0.005, 0.005, 0.036, mats.steelMachined, 0.06, 0.044, 0.03, Math.PI / 2, 0, 0, 10, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  // Long marksman barrel + slotted flash hider
  const barrel = createPart('barrel', [0.38, 0, 0]);
  addCyl(barrel.group, 0.01, 0.013, 0.68, mats.barrelMetal, 0.45, 0.042, 0);
  addBox(barrel.group, 0.026, 0.056, 0.024, mats.steelDark, 0.56, 0.058, 0);
  // Slotted Dragunov flash hider
  addCyl(barrel.group, 0.013, 0.011, 0.095, mats.steelDark, 0.81, 0.042, 0);
  registerPart(model, barrel);

  // Vented wooden handguard
  const hg = createPart('handguard', [0.16, -0.14, 0.12]);
  addBox(hg.group, 0.28, 0.052, 0.038, mats.woodAK, 0.28, 0.038, 0);
  for (let i = 0; i < 6; i++) {
    addBox(hg.group, 0.022, 0.012, 0.042, mats.steelDark, 0.18 + i * 0.04, 0.044, 0);
  }
  registerPart(model, hg);

  // Iconic Dragunov skeleton wooden stock with cheek pad
  const stock = createPart('stock', [-0.36, 0, 0]);
  addBox(stock.group, 0.31, 0.028, 0.036, mats.woodAK, -0.34, 0.025, 0);
  addBox(stock.group, 0.3, 0.024, 0.034, mats.woodAK, -0.34, -0.088, 0, 0, 0, 0.16);
  addBox(stock.group, 0.036, 0.15, 0.038, mats.woodAK, -0.49, -0.038, 0);
  addBox(stock.group, 0.012, 0.155, 0.04, mats.rubberGrip, -0.512, -0.038, 0);
  // Pistol grip bridge
  addBox(stock.group, 0.05, 0.115, 0.034, mats.woodAK, -0.185, -0.055, 0, 0, 0, -0.22);
  // Leather cheek rest
  addBox(stock.group, 0.15, 0.028, 0.046, mats.rubberGrip, -0.34, 0.052, 0);
  registerPart(model, stock);

  // Classic PSO-1 side-mounted scope
  const scope = createPart('scope', [-0.04, 0.28, -0.12]);
  addBox(scope.group, 0.068, 0.072, 0.02, mats.steelDark, -0.04, 0.068, -0.028);
  addCyl(scope.group, 0.018, 0.018, 0.26, mats.atomicSilver, -0.02, 0.118, -0.024);
  addCyl(scope.group, 0.024, 0.018, 0.06, mats.atomicSilver, 0.13, 0.118, -0.024);
  addCyl(scope.group, 0.022, 0.022, 0.045, mats.rubberGrip, -0.165, 0.118, -0.024);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.006, 18), mats.glassLens);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.16, 0.118, -0.024);
  tagPartMesh(lens, 'scope');
  scope.group.add(lens);
  registerPart(model, scope);

  // 10-round steel box magazine
  const mag = createPart('magazine', [0.04, -0.28, 0]);
  addBox(mag.group, 0.088, 0.14, 0.028, mats.steelDark, 0.058, -0.082, 0, 0, 0, 0.12);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  const trigger = createPart('trigger_group', [-0.04, -0.14, 0.1]);
  addBox(trigger.group, 0.008, 0.026, 0.008, mats.steelMachined, -0.06, -0.022, 0, 0, 0, 0.22, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}
