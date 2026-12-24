import * as THREE from 'three';
import type { FinishId } from '../data/weapons';

export interface WeaponMaterials {
  steelDark: THREE.MeshStandardMaterial;
  steelMachined: THREE.MeshStandardMaterial;
  receiverSteel: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshPhysicalMaterial;
  barrelMetal: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  polymerBlack: THREE.MeshStandardMaterial;
  polymerOlive: THREE.MeshStandardMaterial;
  polymerTan: THREE.MeshStandardMaterial;
  woodWalnut: THREE.MeshStandardMaterial;
  woodAK: THREE.MeshStandardMaterial;
  bakelite: THREE.MeshStandardMaterial;
  rubberGrip: THREE.MeshStandardMaterial;
  glassLens: THREE.MeshPhysicalMaterial;
  opticGlow: THREE.MeshBasicMaterial;
  atomicOlive: THREE.MeshStandardMaterial;
  atomicYellow: THREE.MeshStandardMaterial;
  atomicSilver: THREE.MeshStandardMaterial;
  zoneAmber: THREE.MeshStandardMaterial;
  zoneCyan: THREE.MeshStandardMaterial;
  warheadGreen: THREE.MeshStandardMaterial;
  textures: THREE.Texture[];
  allMaterials: THREE.Material[];
}

function createWoodTexture(baseHex: string, streakHex: string, darkHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y++) {
    const wave = Math.sin(y * 0.045) * 0.5 + Math.sin(y * 0.13) * 0.25;
    ctx.strokeStyle = y % 7 === 0 ? darkHex : streakHex;
    ctx.globalAlpha = 0.14 + Math.abs(wave) * 0.18;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const oy = Math.sin(x * 0.02 + y * 0.03) * 5 + wave * 3;
      if (x === 0) ctx.moveTo(x, y + oy);
      else ctx.lineTo(x, y + oy);
    }
    ctx.stroke();
  }

  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 600; i++) {
    const rx = Math.random() * 512;
    const ry = Math.random() * 512;
    ctx.fillStyle = i % 2 === 0 ? darkHex : '#f5d2a4';
    ctx.fillRect(rx, ry, 18 + Math.random() * 45, 1);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createBrushedMetalTexture(): { albedo: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const c1 = document.createElement('canvas');
  c1.width = 512;
  c1.height = 512;
  const ctx1 = c1.getContext('2d')!;
  ctx1.fillStyle = '#323740';
  ctx1.fillRect(0, 0, 512, 512);

  const c2 = document.createElement('canvas');
  c2.width = 512;
  c2.height = 512;
  const ctx2 = c2.getContext('2d')!;
  ctx2.fillStyle = '#808080';
  ctx2.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1400; i++) {
    const y = Math.random() * 512;
    const shade = 40 + Math.floor(Math.random() * 30);
    ctx1.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    ctx1.globalAlpha = 0.28;
    ctx1.fillRect(0, y, 512, 1 + Math.random());

    const b = 100 + Math.floor(Math.random() * 60);
    ctx2.fillStyle = `rgb(${b},${b},${b})`;
    ctx2.globalAlpha = 0.35;
    ctx2.fillRect(0, y, 512, 1);
  }
  ctx1.globalAlpha = 1;
  ctx2.globalAlpha = 1;

  const albedo = new THREE.CanvasTexture(c1);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.RepeatWrapping;

  const bump = new THREE.CanvasTexture(c2);
  bump.colorSpace = THREE.NoColorSpace;
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;

  return { albedo, bump };
}

function createGripBumpTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#686868';
  ctx.fillRect(0, 0, 256, 256);

  const step = 8;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.fillStyle = '#d4d4d4';
      ctx.beginPath();
      ctx.moveTo(x + step / 2, y + 1);
      ctx.lineTo(x + step - 1, y + step / 2);
      ctx.lineTo(x + step / 2, y + step - 1);
      ctx.lineTo(x + 1, y + step / 2);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createFloorTexture(kind: 'studio' | 'range' | 'desert'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  if (kind === 'desert') {
    ctx.fillStyle = '#a88760';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 4500; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const v = 135 + Math.floor(Math.random() * 45);
      ctx.fillStyle = `rgb(${v},${Math.floor(v * 0.8)},${Math.floor(v * 0.56)})`;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(x, y, 2 + Math.random() * 8, 1 + Math.random() * 3);
    }
    ctx.globalAlpha = 0.14;
    ctx.strokeStyle = '#6e5233';
    for (let y = 0; y < 1024; y += 22) {
      ctx.beginPath();
      for (let x = 0; x <= 1024; x += 32) {
        const wy = y + Math.sin(x * 0.015 + y * 0.01) * 6;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = kind === 'studio' ? '#171b22' : '#1e2228';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 3200; i++) {
      const v = 22 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
      ctx.globalAlpha = 0.2;
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 3 + Math.random() * 10, 2 + Math.random() * 6);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = kind === 'studio' ? 'rgba(255,255,255,0.045)' : 'rgba(229,155,45,0.07)';
    ctx.lineWidth = 1;
    for (let p = 0; p <= 1024; p += 128) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 1024);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(1024, p);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

export function createWeaponMaterials(maxAnisotropy: number, isSoftwareGl: boolean): WeaponMaterials {
  const akWoodTex = createWoodTexture('#7c3a1d', '#9c5228', '#3e1a0b');
  const walnutTex = createWoodTexture('#5c331a', '#734224', '#2e160a');
  const metal = createBrushedMetalTexture();
  const gripBump = createGripBumpTexture();

  [akWoodTex, walnutTex, metal.albedo, metal.bump, gripBump].forEach((t) => {
    t.anisotropy = maxAnisotropy;
  });

  const steelDark = new THREE.MeshStandardMaterial({
    color: 0x262a32,
    metalness: 0.86,
    roughness: 0.36,
    bumpMap: metal.bump,
    bumpScale: 0.0025,
  });

  const steelMachined = new THREE.MeshStandardMaterial({
    color: 0x9aa3ae,
    metalness: 0.92,
    roughness: 0.24,
    bumpMap: metal.bump,
    bumpScale: 0.0015,
  });

  const receiverSteel = new THREE.MeshPhysicalMaterial({
    color: 0x2a2f38,
    map: metal.albedo,
    metalness: 0.88,
    roughness: 0.34,
    clearcoat: 0.12,
    clearcoatRoughness: 0.5,
  });

  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xe2e6ec,
    metalness: 0.98,
    roughness: 0.14,
    clearcoat: 0.35,
    clearcoatRoughness: 0.1,
  });

  const barrelMetal = new THREE.MeshStandardMaterial({
    color: 0x1e2229,
    metalness: 0.9,
    roughness: 0.3,
    bumpMap: metal.bump,
    bumpScale: 0.002,
  });

  const brass = new THREE.MeshStandardMaterial({
    color: 0xc99c3c,
    metalness: 0.92,
    roughness: 0.22,
  });

  const polymerBlack = new THREE.MeshStandardMaterial({
    color: 0x1c1f24,
    metalness: 0.08,
    roughness: 0.68,
    bumpMap: gripBump,
    bumpScale: 0.0015,
  });

  const polymerOlive = new THREE.MeshStandardMaterial({
    color: 0x434f38,
    metalness: 0.06,
    roughness: 0.64,
  });

  const polymerTan = new THREE.MeshStandardMaterial({
    color: 0x8f7c5c,
    metalness: 0.18,
    roughness: 0.5,
  });

  const woodWalnut = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: walnutTex,
    metalness: 0.04,
    roughness: 0.56,
  });

  const woodAK = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: akWoodTex,
    metalness: 0.05,
    roughness: 0.48,
  });

  const bakelite = new THREE.MeshStandardMaterial({
    color: 0x9b4620,
    metalness: 0.08,
    roughness: 0.42,
  });

  const rubberGrip = new THREE.MeshStandardMaterial({
    color: 0x16181c,
    metalness: 0.02,
    roughness: 0.85,
    bumpMap: gripBump,
    bumpScale: 0.003,
  });

  const glassLens = new THREE.MeshPhysicalMaterial({
    color: 0x4ca8d8,
    metalness: 0.1,
    roughness: 0.06,
    transmission: isSoftwareGl ? 0 : 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.45 : 0.88,
    ior: 1.52,
    thickness: 0.08,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const opticGlow = new THREE.MeshBasicMaterial({
    color: 0xff3b2f,
  });

  const atomicOlive = new THREE.MeshStandardMaterial({
    color: 0x4b5340,
    metalness: 0.35,
    roughness: 0.54,
    bumpMap: metal.bump,
    bumpScale: 0.003,
  });

  const atomicYellow = new THREE.MeshStandardMaterial({
    color: 0xd4a428,
    metalness: 0.28,
    roughness: 0.44,
    bumpMap: metal.bump,
    bumpScale: 0.002,
  });

  const atomicSilver = new THREE.MeshStandardMaterial({
    color: 0xbac2cc,
    metalness: 0.72,
    roughness: 0.34,
    bumpMap: metal.bump,
    bumpScale: 0.002,
  });

  const zoneAmber = new THREE.MeshStandardMaterial({
    color: 0xd9822b,
    metalness: 0.45,
    roughness: 0.32,
  });

  const zoneCyan = new THREE.MeshStandardMaterial({
    color: 0x3894b8,
    metalness: 0.45,
    roughness: 0.32,
  });

  const warheadGreen = new THREE.MeshStandardMaterial({
    color: 0x3d4d31,
    metalness: 0.25,
    roughness: 0.55,
  });

  const allMaterials = [
    steelDark,
    steelMachined,
    receiverSteel,
    chrome,
    barrelMetal,
    brass,
    polymerBlack,
    polymerOlive,
    polymerTan,
    woodWalnut,
    woodAK,
    bakelite,
    rubberGrip,
    glassLens,
    opticGlow,
    atomicOlive,
    atomicYellow,
    atomicSilver,
    zoneAmber,
    zoneCyan,
    warheadGreen,
  ];

  // Store original properties so finish switching can cleanly restore them
  allMaterials.forEach((mat) => {
    const m = mat as THREE.MeshStandardMaterial;
    mat.userData.origColor = m.color ? m.color.getHex() : 0xffffff;
    mat.userData.origMetalness = m.metalness ?? 0;
    mat.userData.origRoughness = m.roughness ?? 0.5;
    mat.userData.origTransparent = mat.transparent;
    mat.userData.origOpacity = mat.opacity;
    mat.userData.origWireframe = 'wireframe' in m ? Boolean(m.wireframe) : false;
    mat.userData.origDepthWrite = mat.depthWrite;
  });

  return {
    steelDark,
    steelMachined,
    receiverSteel,
    chrome,
    barrelMetal,
    brass,
    polymerBlack,
    polymerOlive,
    polymerTan,
    woodWalnut,
    woodAK,
    bakelite,
    rubberGrip,
    glassLens,
    opticGlow,
    atomicOlive,
    atomicYellow,
    atomicSilver,
    zoneAmber,
    zoneCyan,
    warheadGreen,
    textures: [akWoodTex, walnutTex, metal.albedo, metal.bump, gripBump],
    allMaterials,
  };
}

export function applyFinishToGroup(
  root: THREE.Object3D,
  finish: FinishId,
  mats: WeaponMaterials
): void {
  // First reset shared materials to original state
  mats.allMaterials.forEach((mat) => {
    const m = mat as THREE.MeshStandardMaterial;
    if (m.color && mat.userData.origColor !== undefined) {
      m.color.setHex(mat.userData.origColor);
    }
    if ('metalness' in m && mat.userData.origMetalness !== undefined) {
      m.metalness = mat.userData.origMetalness;
    }
    if ('roughness' in m && mat.userData.origRoughness !== undefined) {
      m.roughness = mat.userData.origRoughness;
    }
    mat.transparent = Boolean(mat.userData.origTransparent);
    mat.opacity = mat.userData.origOpacity ?? 1;
    mat.depthWrite = mat.userData.origDepthWrite ?? true;
    if ('wireframe' in m) m.wireframe = false;
    mat.needsUpdate = true;
  });

  if (finish === 'standard') return;

  const metalTargets = [
    mats.steelDark,
    mats.receiverSteel,
    mats.barrelMetal,
    mats.atomicOlive,
    mats.atomicYellow,
    mats.atomicSilver,
  ];

  if (finish === 'chrome') {
    metalTargets.forEach((m) => {
      m.color.setHex(0xdce2ea);
      m.metalness = 0.96;
      m.roughness = 0.14;
    });
  } else if (finish === 'tactical') {
    metalTargets.forEach((m) => {
      m.color.setHex(0x16191e);
      m.metalness = 0.45;
      m.roughness = 0.56;
    });
    mats.woodAK.color.setHex(0x23262c);
    mats.woodWalnut.color.setHex(0x23262c);
    mats.bakelite.color.setHex(0x1d2025);
    mats.polymerTan.color.setHex(0x202329);
    mats.polymerOlive.color.setHex(0x1d221c);
  } else if (finish === 'gold') {
    metalTargets.forEach((m) => {
      m.color.setHex(0xe5b548);
      m.metalness = 0.95;
      m.roughness = 0.18;
    });
    mats.steelMachined.color.setHex(0xf2d179);
    mats.steelMachined.metalness = 0.98;
    mats.steelMachined.roughness = 0.12;
  } else if (finish === 'xray') {
    const internalMats = new Set<THREE.Material>([
      mats.steelMachined,
      mats.chrome,
      mats.brass,
      mats.opticGlow,
      mats.zoneAmber,
      mats.zoneCyan,
    ]);
    mats.allMaterials.forEach((mat) => {
      if (mat === mats.opticGlow) return;
      const isInternal = internalMats.has(mat);
      mat.transparent = true;
      mat.opacity = isInternal ? 0.94 : 0.22;
      mat.depthWrite = isInternal;
      mat.needsUpdate = true;
    });
  }
}

export function disposeWeaponMaterials(mats: WeaponMaterials): void {
  mats.allMaterials.forEach((m) => m.dispose());
  mats.textures.forEach((t) => t.dispose());
}
