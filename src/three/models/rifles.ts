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

function createCurvedMagMesh(
  depth: number,
  mat: THREE.Material,
  partId: string,
  curveFactor = 0.08,
  height = 0.22,
  width = 0.062
): THREE.Mesh {
  const shape = new THREE.Shape();
  const segs = 10;
  shape.moveTo(-width / 2, 0);
  for (let i = 1; i <= segs; i++) {
    const t = i / segs;
    const ox = t * t * curveFactor;
    shape.lineTo(-width / 2 + ox, -t * height);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const ox = t * t * curveFactor;
    shape.lineTo(width / 2 + ox, -t * height);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.0025,
    bevelThickness: 0.0025,
    bevelSegments: 2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.z = -depth / 2;
  tagPartMesh(mesh, partId, false);
  return mesh;
}

export function buildAK47(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0.0,
    boltTravel: 0.095,
    magHomeY: 0,
  };

  // Receiver (core)
  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.29, 0.062, 0.036, mats.receiverSteel, -0.02, 0.012, 0);
  // Front & rear trunnion blocks
  addBox(receiver.group, 0.048, 0.066, 0.04, mats.steelDark, 0.11, 0.015, 0);
  addBox(receiver.group, 0.038, 0.064, 0.038, mats.steelDark, -0.15, 0.012, 0);
  // Selector lever on right side
  addBox(receiver.group, 0.11, 0.012, 0.004, mats.steelDark, -0.03, 0.018, 0.021, 0, 0, -0.08);
  addCyl(receiver.group, 0.006, 0.006, 0.006, mats.steelMachined, -0.082, 0.023, 0.022, Math.PI / 2, 0, 0);
  // Mag well lip
  addBox(receiver.group, 0.072, 0.016, 0.034, mats.steelDark, 0.042, -0.022, 0);
  // Rivets
  [-0.145, -0.125, 0.095, 0.115].forEach((rx) => {
    addCyl(receiver.group, 0.0035, 0.0035, 0.042, mats.steelMachined, rx, 0.022, 0, Math.PI / 2, 0, 0, 10);
    addCyl(receiver.group, 0.0035, 0.0035, 0.042, mats.steelMachined, rx, -0.006, 0, Math.PI / 2, 0, 0, 10);
  });
  // Trigger guard
  addBox(receiver.group, 0.078, 0.005, 0.014, mats.steelDark, -0.055, -0.048, 0);
  addBox(receiver.group, 0.005, 0.03, 0.014, mats.steelDark, -0.018, -0.033, 0);
  addBox(receiver.group, 0.005, 0.03, 0.014, mats.steelDark, -0.092, -0.033, 0);
  registerPart(model, receiver);

  // Dust cover (removable top)
  const dust = createPart('dust_cover', [0, 0.24, 0], [0, 0, 0.08]);
  addExtrude(
    dust.group,
    [
      [-0.165, 0.043],
      [-0.15, 0.073],
      [0.085, 0.073],
      [0.105, 0.055],
      [0.105, 0.043],
    ],
    0.035,
    mats.receiverSteel,
    0.003
  );
  // Stamped ribs
  [-0.1, -0.055, -0.01, 0.035].forEach((rx) => {
    addBox(dust.group, 0.008, 0.003, 0.038, mats.steelDark, rx, 0.075, 0);
  });
  // Rear button latch
  addBox(dust.group, 0.012, 0.014, 0.01, mats.steelMachined, -0.168, 0.048, 0);
  registerPart(model, dust);

  // Bolt carrier & charging handle (internal animated!)
  const bolt = createPart('bolt_carrier', [0.06, 0.14, 0.16]);
  addCyl(bolt.group, 0.011, 0.011, 0.165, mats.steelMachined, 0.02, 0.044, 0.003, 0, 0, Math.PI / 2, 16, true);
  // Piston rod extending into gas tube
  addCyl(bolt.group, 0.006, 0.006, 0.19, mats.chrome, 0.195, 0.066, 0, 0, 0, Math.PI / 2, 14, true);
  addCyl(bolt.group, 0.009, 0.009, 0.034, mats.chrome, 0.285, 0.066, 0, 0, 0, Math.PI / 2, 14, true);
  // Charging handle sticking out right
  addCyl(bolt.group, 0.0045, 0.0055, 0.034, mats.steelMachined, 0.065, 0.042, 0.031, Math.PI / 2, 0, 0, 12, true);
  addBox(bolt.group, 0.012, 0.016, 0.018, mats.steelMachined, 0.065, 0.045, 0.044, 0, 0, 0, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  // Recoil spring
  const spring = createPart('recoil_spring', [-0.14, 0.18, 0.12]);
  addCyl(spring.group, 0.003, 0.003, 0.185, mats.steelDark, -0.07, 0.044, 0, 0, 0, Math.PI / 2, 10, true);
  addSpringHelix(spring.group, -0.155, 0.015, 0.044, 0, 0.0075, 16, 0.0016, mats.steelMachined, true);
  registerPart(model, spring);

  // Barrel & slant muzzle brake
  const barrel = createPart('barrel', [0.28, 0.02, 0]);
  addCyl(barrel.group, 0.011, 0.013, 0.49, mats.barrelMetal, 0.365, 0.042, 0);
  // Barrel collars & gas block
  addCyl(barrel.group, 0.016, 0.016, 0.024, mats.steelDark, 0.355, 0.042, 0);
  addBox(barrel.group, 0.026, 0.056, 0.026, mats.steelDark, 0.435, 0.058, 0, 0, 0, -0.18);
  // Slant muzzle brake
  addCyl(barrel.group, 0.013, 0.013, 0.046, mats.steelDark, 0.625, 0.042, 0);
  addBox(barrel.group, 0.028, 0.024, 0.024, mats.steelDark, 0.635, 0.036, 0, 0, 0, 0.45);
  // Cleaning rod underneath barrel
  addCyl(barrel.group, 0.0028, 0.0028, 0.42, mats.steelDark, 0.36, 0.019, 0);
  registerPart(model, barrel);

  // Gas tube
  const gasTube = createPart('gas_tube', [0.16, 0.22, -0.05]);
  addCyl(gasTube.group, 0.011, 0.011, 0.26, mats.steelDark, 0.295, 0.072, 0);
  addBox(gasTube.group, 0.02, 0.03, 0.024, mats.steelDark, 0.16, 0.068, 0);
  addBox(gasTube.group, 0.02, 0.028, 0.022, mats.steelDark, 0.42, 0.07, 0);
  registerPart(model, gasTube);

  // Wooden handguard (upper + lower)
  const handguard = createPart('handguard', [0.14, -0.14, 0.1]);
  addExtrude(
    handguard.group,
    [
      [0.135, 0.016],
      [0.335, 0.022],
      [0.335, 0.055],
      [0.135, 0.056],
    ],
    0.042,
    mats.woodAK,
    0.004
  );
  // Upper wood sleeve around gas tube
  addCyl(handguard.group, 0.017, 0.017, 0.16, mats.woodAK, 0.255, 0.072, 0);
  // Steel retainer cap
  addBox(handguard.group, 0.014, 0.052, 0.045, mats.steelDark, 0.34, 0.038, 0);
  registerPart(model, handguard);

  // Wooden buttstock
  const stock = createPart('stock', [-0.34, 0, 0]);
  addExtrude(
    stock.group,
    [
      [-0.165, 0.042],
      [-0.43, 0.008],
      [-0.445, -0.105],
      [-0.405, -0.108],
      [-0.165, -0.014],
    ],
    0.036,
    mats.woodAK,
    0.005
  );
  // Buttplate metal
  addBox(stock.group, 0.008, 0.116, 0.04, mats.steelDark, -0.442, -0.048, 0, 0, 0, -0.12);
  // Sling swivel
  addBox(stock.group, 0.022, 0.006, 0.006, mats.steelMachined, -0.35, -0.068, 0);
  registerPart(model, stock);

  // Pistol grip
  const grip = createPart('grip', [-0.08, -0.22, -0.06], [0, 0, -0.22]);
  addExtrude(
    grip.group,
    [
      [-0.118, -0.018],
      [-0.078, -0.018],
      [-0.116, -0.138],
      [-0.162, -0.132],
    ],
    0.028,
    mats.woodAK,
    0.005
  );
  // Grip checkering inlay
  addBox(grip.group, 0.028, 0.08, 0.039, mats.bakelite, -0.118, -0.078, 0, 0, 0, -0.28);
  registerPart(model, grip);

  // Curved steel/bakelite magazine
  const mag = createPart('magazine', [0.05, -0.3, 0], [0, 0, 0.14]);
  const magMesh = createCurvedMagMesh(0.028, mats.bakelite, 'magazine', 0.095, 0.23, 0.064);
  magMesh.position.set(0.042, -0.018, -0.014);
  mag.group.add(magMesh);
  // Base plate
  addBox(mag.group, 0.072, 0.009, 0.034, mats.steelDark, 0.138, -0.248, 0, 0, 0, 0.55);
  // Spine ribs
  addBox(mag.group, 0.012, 0.21, 0.034, mats.steelDark, 0.068, -0.128, 0, 0, 0, 0.35);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  // Trigger group
  const trigger = createPart('trigger_group', [-0.04, -0.15, 0.12]);
  addExtrude(
    trigger.group,
    [
      [-0.064, -0.012],
      [-0.056, -0.012],
      [-0.061, -0.039],
      [-0.068, -0.042],
      [-0.07, -0.032],
    ],
    0.008,
    mats.steelMachined,
    0.001,
    0,
    0,
    -0.004,
    true
  );
  // Internal hammer block
  addBox(trigger.group, 0.026, 0.022, 0.018, mats.steelDark, -0.058, 0.018, 0, 0, 0, 0, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  // Front & rear sights
  const sights = createPart('sights', [0.1, 0.3, -0.08]);
  // Rear tangent sight base
  addBox(sights.group, 0.064, 0.024, 0.022, mats.steelDark, 0.13, 0.082, 0);
  addBox(sights.group, 0.052, 0.006, 0.016, mats.steelMachined, 0.122, 0.096, 0, 0, 0, 0.08);
  // Front sight tower
  addBox(sights.group, 0.022, 0.064, 0.018, mats.steelDark, 0.56, 0.07, 0);
  addBox(sights.group, 0.014, 0.018, 0.004, mats.steelDark, 0.56, 0.105, 0.011);
  addBox(sights.group, 0.014, 0.018, 0.004, mats.steelDark, 0.56, 0.105, -0.011);
  addCyl(sights.group, 0.0022, 0.0022, 0.018, mats.opticGlow, 0.56, 0.101, 0, 0, 0, 0, 8);
  registerPart(model, sights);

  return finalizeModel(model);
}

export function buildM4A1(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.08,
    magHomeY: 0,
  };

  // Lower receiver (core)
  const lower = createPart('lower_receiver', [0, 0, 0]);
  addBox(lower.group, 0.22, 0.048, 0.036, mats.polymerBlack, -0.03, 0.0, 0);
  // Magwell
  addBox(lower.group, 0.068, 0.062, 0.038, mats.receiverSteel, 0.046, -0.022, 0);
  // Buffer tube
  addCyl(lower.group, 0.016, 0.016, 0.2, mats.receiverSteel, -0.23, 0.022, 0);
  // Trigger guard
  addBox(lower.group, 0.068, 0.006, 0.014, mats.polymerBlack, -0.03, -0.046, 0);
  addBox(lower.group, 0.006, 0.026, 0.014, mats.polymerBlack, 0.004, -0.033, 0);
  addBox(lower.group, 0.006, 0.026, 0.014, mats.polymerBlack, -0.064, -0.033, 0);
  registerPart(model, lower);

  // Upper receiver with Picatinny rail
  const upper = createPart('upper_receiver', [0, 0.18, 0]);
  addBox(upper.group, 0.22, 0.042, 0.036, mats.receiverSteel, -0.02, 0.042, 0);
  // Forward assist bulge
  addCyl(upper.group, 0.008, 0.008, 0.036, mats.steelDark, -0.1, 0.038, 0.02, 0, 0.3, Math.PI / 2);
  // Top rail slots
  for (let x = -0.12; x <= 0.08; x += 0.018) {
    addBox(upper.group, 0.01, 0.008, 0.024, mats.steelDark, x, 0.066, 0);
  }
  registerPart(model, upper);

  // Bolt carrier group
  const bolt = createPart('bolt_carrier', [-0.14, 0.16, 0.14]);
  addCyl(bolt.group, 0.012, 0.012, 0.145, mats.chrome, -0.01, 0.042, 0, 0, 0, Math.PI / 2, 16, true);
  // Rear charging handle T-tab
  addBox(bolt.group, 0.11, 0.008, 0.016, mats.steelDark, -0.08, 0.056, 0, 0, 0, 0, true);
  addBox(bolt.group, 0.018, 0.012, 0.046, mats.steelDark, -0.135, 0.056, 0, 0, 0, 0, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  // Quad-rail handguard
  const hg = createPart('handguard', [0.14, 0.08, 0.14]);
  addCyl(hg.group, 0.026, 0.026, 0.24, mats.steelDark, 0.21, 0.042, 0, 0, 0, Math.PI / 2, 12);
  // Four rail strips
  for (let x = 0.11; x <= 0.31; x += 0.022) {
    addBox(hg.group, 0.012, 0.008, 0.022, mats.polymerBlack, x, 0.068, 0);
    addBox(hg.group, 0.012, 0.008, 0.022, mats.polymerBlack, x, 0.016, 0);
    addBox(hg.group, 0.012, 0.02, 0.008, mats.polymerBlack, x, 0.042, 0.028);
    addBox(hg.group, 0.012, 0.02, 0.008, mats.polymerBlack, x, 0.042, -0.028);
  }
  registerPart(model, hg);

  // Barrel & A2 flash hider
  const barrel = createPart('barrel', [0.32, 0.0, 0]);
  addCyl(barrel.group, 0.0105, 0.012, 0.46, mats.barrelMetal, 0.32, 0.042, 0);
  // Front gas block / sight triangle
  addExtrude(
    barrel.group,
    [
      [0.37, 0.025],
      [0.415, 0.025],
      [0.405, 0.095],
      [0.39, 0.095],
    ],
    0.018,
    mats.steelDark,
    0.002
  );
  // Flash hider birdcage
  addCyl(barrel.group, 0.014, 0.013, 0.056, mats.steelDark, 0.56, 0.042, 0);
  registerPart(model, barrel);

  // Telescopic Crane stock
  const stock = createPart('stock', [-0.32, 0, 0]);
  addExtrude(
    stock.group,
    [
      [-0.35, 0.046],
      [-0.22, 0.044],
      [-0.22, 0.002],
      [-0.32, -0.068],
      [-0.358, -0.068],
    ],
    0.044,
    mats.polymerBlack,
    0.005
  );
  addBox(stock.group, 0.014, 0.118, 0.046, mats.rubberGrip, -0.358, -0.012, 0);
  registerPart(model, stock);

  // Pistol grip
  const grip = createPart('grip', [-0.08, -0.22, -0.06]);
  addExtrude(
    grip.group,
    [
      [-0.1, -0.015],
      [-0.062, -0.015],
      [-0.1, -0.132],
      [-0.142, -0.128],
    ],
    0.03,
    mats.polymerBlack,
    0.005
  );
  registerPart(model, grip);

  // Vertical foregrip
  const fg = createPart('foregrip', [0.16, -0.26, 0.06]);
  addBox(fg.group, 0.04, 0.016, 0.028, mats.steelDark, 0.24, 0.006, 0);
  addCyl(fg.group, 0.016, 0.014, 0.105, mats.rubberGrip, 0.24, -0.052, 0, 0, 0, 0, 16);
  registerPart(model, fg);

  // Holographic sight (optic)
  const optic = createPart('optic', [0, 0.34, -0.08]);
  addBox(optic.group, 0.092, 0.022, 0.034, mats.steelDark, -0.01, 0.082, 0);
  addBox(optic.group, 0.072, 0.044, 0.042, mats.polymerBlack, -0.01, 0.11, 0);
  // Glass window
  const lens = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.03, 0.032), mats.glassLens);
  lens.position.set(0.02, 0.112, 0);
  tagPartMesh(lens, 'optic');
  optic.group.add(lens);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.0035, 8, 8), mats.opticGlow);
  dot.position.set(0.016, 0.112, 0);
  optic.group.add(dot);
  registerPart(model, optic);

  // STANAG magazine
  const mag = createPart('magazine', [0.04, -0.3, 0]);
  const magMesh = createCurvedMagMesh(0.026, mats.steelDark, 'magazine', 0.032, 0.2, 0.062);
  magMesh.position.set(0.046, -0.02, -0.013);
  mag.group.add(magMesh);
  addBox(mag.group, 0.066, 0.008, 0.03, mats.polymerBlack, 0.078, -0.222, 0, 0, 0, 0.22);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  // Trigger
  const trigger = createPart('trigger_group', [-0.04, -0.14, 0.1]);
  addBox(trigger.group, 0.009, 0.028, 0.008, mats.steelMachined, -0.035, -0.028, 0, 0, 0, 0.2, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  return finalizeModel(model);
}

export function buildMP5(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.075,
    magHomeY: 0,
  };

  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.29, 0.052, 0.036, mats.receiverSteel, -0.01, 0.028, 0);
  // Cocking tube above barrel
  addCyl(receiver.group, 0.013, 0.013, 0.23, mats.steelDark, 0.17, 0.062, 0);
  // Charging knob on left side
  addBox(receiver.group, 0.016, 0.012, 0.028, mats.rubberGrip, 0.24, 0.064, -0.024);
  registerPart(model, receiver);

  const bolt = createPart('bolt_carrier', [0.04, 0.18, 0.14]);
  addCyl(bolt.group, 0.012, 0.012, 0.12, mats.chrome, 0.01, 0.032, 0, 0, 0, Math.PI / 2, 14, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  const lower = createPart('lower_grip', [-0.06, -0.18, 0.08]);
  addBox(lower.group, 0.16, 0.034, 0.034, mats.polymerBlack, -0.045, -0.01, 0, 0, 0, 0, true);
  addExtrude(
    lower.group,
    [
      [-0.115, -0.02],
      [-0.07, -0.02],
      [-0.105, -0.135],
      [-0.15, -0.13],
    ],
    0.032,
    mats.polymerBlack,
    0.005,
    0,
    0,
    -0.016,
    true
  );
  addBox(lower.group, 0.06, 0.006, 0.014, mats.polymerBlack, -0.045, -0.048, 0);
  addBox(lower.group, 0.008, 0.022, 0.008, mats.steelMachined, -0.048, -0.032, 0, 0, 0, 0.2, true);
  registerPart(model, lower);
  model.triggerGroup = lower.group;

  const hg = createPart('handguard', [0.12, -0.12, 0.12]);
  addExtrude(
    hg.group,
    [
      [0.09, -0.005],
      [0.29, 0.006],
      [0.29, 0.056],
      [0.09, 0.056],
    ],
    0.046,
    mats.polymerBlack,
    0.008
  );
  registerPart(model, hg);

  const barrel = createPart('barrel', [0.24, 0.0, 0]);
  addCyl(barrel.group, 0.011, 0.012, 0.24, mats.barrelMetal, 0.22, 0.03, 0);
  registerPart(model, barrel);

  // Iconic detachable suppressor
  const suppressor = createPart('suppressor', [0.46, 0.0, 0]);
  addCyl(suppressor.group, 0.021, 0.021, 0.22, mats.steelDark, 0.45, 0.03, 0, 0, 0, Math.PI / 2, 24);
  addCyl(suppressor.group, 0.0225, 0.0225, 0.03, mats.rubberGrip, 0.36, 0.03, 0, 0, 0, Math.PI / 2, 24);
  registerPart(model, suppressor);

  // Collapsible wire stock
  const stock = createPart('stock', [-0.3, 0, 0]);
  addBox(stock.group, 0.025, 0.062, 0.04, mats.steelDark, -0.165, 0.024, 0);
  addBox(stock.group, 0.22, 0.008, 0.006, mats.steelMachined, -0.275, 0.036, 0.02);
  addBox(stock.group, 0.22, 0.008, 0.006, mats.steelMachined, -0.275, 0.036, -0.02);
  addBox(stock.group, 0.028, 0.115, 0.038, mats.rubberGrip, -0.39, -0.002, 0);
  registerPart(model, stock);

  // Curved 9mm magazine
  const mag = createPart('magazine', [0.05, -0.28, 0]);
  const magMesh = createCurvedMagMesh(0.024, mats.steelDark, 'magazine', 0.058, 0.21, 0.044);
  magMesh.position.set(0.058, -0.012, -0.012);
  mag.group.add(magMesh);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  // Drum sights
  const sights = createPart('sights', [0.08, 0.26, -0.06]);
  addCyl(sights.group, 0.014, 0.014, 0.02, mats.steelDark, -0.1, 0.068, 0, 0.35, 0, 0, 14);
  addCyl(sights.group, 0.014, 0.014, 0.018, mats.steelDark, 0.28, 0.072, 0, 0, 0, Math.PI / 2, 16);
  addCyl(sights.group, 0.0022, 0.0022, 0.014, mats.opticGlow, 0.28, 0.072, 0, 0, 0, 0, 8);
  registerPart(model, sights);

  return finalizeModel(model);
}

export function buildSCARH(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.085,
    magHomeY: 0,
  };

  // Monolithic upper (core)
  const upper = createPart('upper_receiver', [0, 0, 0]);
  addBox(upper.group, 0.48, 0.056, 0.042, mats.polymerTan, 0.09, 0.04, 0);
  // Top Picatinny rail
  for (let x = -0.13; x <= 0.31; x += 0.022) {
    addBox(upper.group, 0.012, 0.008, 0.026, mats.steelDark, x, 0.072, 0);
    addBox(upper.group, 0.012, 0.018, 0.008, mats.steelDark, x + 0.16 > 0.31 ? 0.25 : x + 0.16, 0.036, 0.025);
  }
  registerPart(model, upper);

  const lower = createPart('lower_receiver', [-0.04, -0.18, 0.08]);
  addBox(lower.group, 0.22, 0.036, 0.038, mats.polymerTan, -0.02, -0.002, 0, 0, 0, 0, true);
  addBox(lower.group, 0.072, 0.048, 0.04, mats.polymerTan, 0.058, -0.022, 0);
  addBox(lower.group, 0.008, 0.024, 0.008, mats.steelMachined, -0.042, -0.034, 0, 0, 0, 0.2, true);
  addBox(lower.group, 0.068, 0.006, 0.016, mats.polymerTan, -0.042, -0.048, 0);
  registerPart(model, lower);
  model.triggerGroup = lower.group;

  const bolt = createPart('bolt_carrier', [0.06, 0.16, 0.16]);
  addBox(bolt.group, 0.14, 0.026, 0.022, mats.steelMachined, 0.02, 0.042, 0, 0, 0, 0, true);
  addCyl(bolt.group, 0.006, 0.006, 0.034, mats.steelDark, 0.075, 0.042, 0.034, Math.PI / 2, 0, 0, 10, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  const barrel = createPart('barrel', [0.3, 0, 0]);
  addCyl(barrel.group, 0.012, 0.0135, 0.34, mats.barrelMetal, 0.45, 0.042, 0);
  addBox(barrel.group, 0.045, 0.028, 0.028, mats.steelDark, 0.62, 0.042, 0);
  registerPart(model, barrel);

  // Iconic "Ugg boot" folding stock
  const stock = createPart('stock', [-0.34, 0, 0]);
  addExtrude(
    stock.group,
    [
      [-0.15, 0.064],
      [-0.4, 0.056],
      [-0.43, 0.022],
      [-0.43, -0.088],
      [-0.365, -0.088],
      [-0.33, -0.038],
      [-0.15, -0.012],
    ],
    0.04,
    mats.polymerTan,
    0.006
  );
  // Adjustable cheek riser
  addBox(stock.group, 0.17, 0.022, 0.038, mats.polymerBlack, -0.27, 0.069, 0);
  // Rubber buttpad
  addBox(stock.group, 0.018, 0.112, 0.044, mats.rubberGrip, -0.436, -0.032, 0);
  registerPart(model, stock);

  // Optic
  const optic = createPart('optic', [0, 0.3, -0.08]);
  addBox(optic.group, 0.11, 0.024, 0.032, mats.steelDark, -0.01, 0.086, 0);
  addCyl(optic.group, 0.022, 0.022, 0.16, mats.steelDark, -0.01, 0.115, 0, 0, 0, Math.PI / 2, 20);
  addCyl(optic.group, 0.026, 0.022, 0.045, mats.steelDark, 0.085, 0.115, 0, 0, 0, Math.PI / 2, 20);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.006, 20), mats.glassLens);
  lens.rotation.z = Math.PI / 2;
  lens.position.set(0.108, 0.115, 0);
  tagPartMesh(lens, 'optic');
  optic.group.add(lens);
  registerPart(model, optic);

  // Straight 7.62 box magazine
  const mag = createPart('magazine', [0.04, -0.3, 0]);
  addBox(mag.group, 0.072, 0.21, 0.032, mats.polymerTan, 0.058, -0.125, 0, 0, 0, 0.06);
  addBox(mag.group, 0.078, 0.012, 0.036, mats.steelDark, 0.064, -0.23, 0, 0, 0, 0.06);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  const grip = createPart('grip', [-0.08, -0.24, -0.06]);
  addExtrude(
    grip.group,
    [
      [-0.108, -0.018],
      [-0.072, -0.018],
      [-0.112, -0.132],
      [-0.15, -0.126],
    ],
    0.03,
    mats.polymerBlack,
    0.005
  );
  registerPart(model, grip);

  return finalizeModel(model);
}

export function buildAK74M(mats: WeaponMaterials): BuiltWeaponModel {
  const model: BuiltWeaponModel = {
    root: new THREE.Group(),
    parts: new Map(),
    boltHomeX: 0,
    boltTravel: 0.095,
    magHomeY: 0,
  };

  const receiver = createPart('receiver', [0, 0, 0]);
  addBox(receiver.group, 0.295, 0.062, 0.036, mats.receiverSteel, -0.02, 0.012, 0);
  addBox(receiver.group, 0.048, 0.066, 0.04, mats.steelDark, 0.11, 0.015, 0);
  // Side dovetail optics mount rail
  addBox(receiver.group, 0.11, 0.016, 0.008, mats.steelDark, -0.05, 0.026, -0.022);
  addBox(receiver.group, 0.11, 0.012, 0.004, mats.steelDark, -0.03, 0.018, 0.021, 0, 0, -0.08);
  addBox(receiver.group, 0.072, 0.016, 0.034, mats.steelDark, 0.042, -0.022, 0);
  addBox(receiver.group, 0.078, 0.005, 0.014, mats.steelDark, -0.055, -0.048, 0);
  addBox(receiver.group, 0.005, 0.03, 0.014, mats.steelDark, -0.018, -0.033, 0);
  addBox(receiver.group, 0.005, 0.03, 0.014, mats.steelDark, -0.092, -0.033, 0);
  registerPart(model, receiver);

  const dust = createPart('dust_cover', [0, 0.24, 0], [0, 0, 0.06]);
  addExtrude(
    dust.group,
    [
      [-0.165, 0.043],
      [-0.15, 0.073],
      [0.085, 0.073],
      [0.105, 0.055],
      [0.105, 0.043],
    ],
    0.035,
    mats.receiverSteel,
    0.003
  );
  registerPart(model, dust);

  const bolt = createPart('bolt_carrier', [0.06, 0.14, 0.16]);
  addCyl(bolt.group, 0.011, 0.011, 0.165, mats.steelMachined, 0.02, 0.044, 0.003, 0, 0, Math.PI / 2, 16, true);
  addCyl(bolt.group, 0.006, 0.006, 0.19, mats.chrome, 0.195, 0.066, 0, 0, 0, Math.PI / 2, 14, true);
  addCyl(bolt.group, 0.0045, 0.0055, 0.034, mats.steelMachined, 0.065, 0.042, 0.031, Math.PI / 2, 0, 0, 12, true);
  registerPart(model, bolt);
  model.boltGroup = bolt.group;

  const spring = createPart('recoil_spring', [-0.14, 0.18, 0.12]);
  addCyl(spring.group, 0.003, 0.003, 0.185, mats.steelDark, -0.07, 0.044, 0, 0, 0, Math.PI / 2, 10, true);
  addSpringHelix(spring.group, -0.155, 0.015, 0.044, 0, 0.0075, 16, 0.0016, mats.steelMachined, true);
  registerPart(model, spring);

  // Barrel with iconic big dual-chamber AK-74 muzzle brake
  const barrel = createPart('barrel', [0.3, 0.02, 0]);
  addCyl(barrel.group, 0.01, 0.012, 0.49, mats.barrelMetal, 0.365, 0.042, 0);
  addBox(barrel.group, 0.026, 0.056, 0.026, mats.steelDark, 0.435, 0.058, 0);
  // Dual-chamber DTK brake
  addCyl(barrel.group, 0.0155, 0.0145, 0.088, mats.steelDark, 0.642, 0.042, 0);
  addBox(barrel.group, 0.016, 0.032, 0.012, mats.barrelMetal, 0.652, 0.042, 0.014);
  addBox(barrel.group, 0.016, 0.032, 0.012, mats.barrelMetal, 0.652, 0.042, -0.014);
  addCyl(barrel.group, 0.0028, 0.0028, 0.42, mats.steelDark, 0.36, 0.019, 0);
  registerPart(model, barrel);

  const gasTube = createPart('gas_tube', [0.16, 0.22, -0.05]);
  addCyl(gasTube.group, 0.011, 0.011, 0.26, mats.steelDark, 0.295, 0.072, 0);
  registerPart(model, gasTube);

  // Black polymer handguard
  const handguard = createPart('handguard', [0.14, -0.14, 0.1]);
  addExtrude(
    handguard.group,
    [
      [0.135, 0.014],
      [0.335, 0.02],
      [0.335, 0.056],
      [0.135, 0.056],
    ],
    0.044,
    mats.polymerBlack,
    0.005
  );
  addCyl(handguard.group, 0.018, 0.018, 0.16, mats.polymerBlack, 0.255, 0.072, 0);
  registerPart(model, handguard);

  // Folding black polymer stock
  const stock = createPart('stock', [-0.34, 0, 0]);
  addExtrude(
    stock.group,
    [
      [-0.165, 0.042],
      [-0.445, 0.012],
      [-0.46, -0.105],
      [-0.415, -0.108],
      [-0.165, -0.014],
    ],
    0.036,
    mats.polymerBlack,
    0.005
  );
  addBox(stock.group, 0.012, 0.118, 0.04, mats.steelDark, -0.456, -0.046, 0, 0, 0, -0.12);
  registerPart(model, stock);

  const grip = createPart('grip', [-0.08, -0.22, -0.06]);
  addExtrude(
    grip.group,
    [
      [-0.118, -0.018],
      [-0.078, -0.018],
      [-0.116, -0.138],
      [-0.162, -0.132],
    ],
    0.028,
    mats.polymerBlack,
    0.005
  );
  registerPart(model, grip);

  // Iconic plum/bakelite ribbed 5.45 magazine
  const mag = createPart('magazine', [0.05, -0.3, 0]);
  const magMesh = createCurvedMagMesh(0.027, mats.bakelite, 'magazine', 0.068, 0.225, 0.06);
  magMesh.position.set(0.042, -0.018, -0.0135);
  mag.group.add(magMesh);
  addBox(mag.group, 0.066, 0.009, 0.032, mats.steelDark, 0.11, -0.244, 0, 0, 0, 0.42);
  registerPart(model, mag);
  model.magazineGroup = mag.group;

  const trigger = createPart('trigger_group', [-0.04, -0.15, 0.12]);
  addBox(trigger.group, 0.008, 0.028, 0.008, mats.steelMachined, -0.06, -0.026, 0, 0, 0, 0.22, true);
  registerPart(model, trigger);
  model.triggerGroup = trigger.group;

  const sights = createPart('sights', [0.1, 0.3, -0.08]);
  addBox(sights.group, 0.064, 0.024, 0.022, mats.steelDark, 0.13, 0.082, 0);
  addBox(sights.group, 0.022, 0.064, 0.018, mats.steelDark, 0.56, 0.07, 0);
  addCyl(sights.group, 0.0022, 0.0022, 0.018, mats.opticGlow, 0.56, 0.101, 0, 0, 0, 0, 8);
  registerPart(model, sights);

  return finalizeModel(model);
}
