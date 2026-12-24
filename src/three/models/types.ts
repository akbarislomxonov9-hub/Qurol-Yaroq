import * as THREE from 'three';

export interface PartNode {
  id: string;
  group: THREE.Group;
  homePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
  explodeRot?: THREE.Euler;
  baseScale: THREE.Vector3;
}

export interface BuiltWeaponModel {
  root: THREE.Group;
  parts: Map<string, PartNode>;
  boltGroup?: THREE.Group;
  slideGroup?: THREE.Group;
  magazineGroup?: THREE.Group;
  pumpGroup?: THREE.Group;
  triggerGroup?: THREE.Group;
  warheadGroup?: THREE.Group;
  boltHomeX?: number;
  boltTravel?: number;
  pumpHomeX?: number;
  magHomeY?: number;
  warheadHomeX?: number;
}

export function createPart(
  id: string,
  explodeOffset: [number, number, number],
  explodeRot?: [number, number, number]
): PartNode {
  const group = new THREE.Group();
  group.name = id;
  group.userData.partId = id;
  return {
    id,
    group,
    homePos: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(...explodeOffset),
    explodeRot: explodeRot ? new THREE.Euler(...explodeRot) : undefined,
    baseScale: new THREE.Vector3(1, 1, 1),
  };
}

export function tagPartMesh(
  mesh: THREE.Mesh,
  partId: string,
  isInternal = false
): THREE.Mesh {
  mesh.userData.partId = partId;
  mesh.userData.isInternal = isInternal;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.layers.enable(1); // Raycast inspection layer
  return mesh;
}

export function addBox(
  parent: THREE.Group,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = 0,
  isInternal = false
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  tagPartMesh(mesh, parent.userData.partId, isInternal);
  parent.add(mesh);
  return mesh;
}

export function addCyl(
  parent: THREE.Group,
  rTop: number,
  rBot: number,
  len: number,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
  rx = 0,
  ry = 0,
  rz = Math.PI / 2,
  seg = 20,
  isInternal = false
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, len, seg), mat);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  tagPartMesh(mesh, parent.userData.partId, isInternal);
  parent.add(mesh);
  return mesh;
}

export function addExtrude(
  parent: THREE.Group,
  points: [number, number][],
  depth: number,
  mat: THREE.Material,
  bevel = 0.003,
  x = 0,
  y = 0,
  z = -depth / 2,
  isInternal = false
): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
  });
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  tagPartMesh(mesh, parent.userData.partId, isInternal);
  parent.add(mesh);
  return mesh;
}

export function addSpringHelix(
  parent: THREE.Group,
  xStart: number,
  xEnd: number,
  y: number,
  z: number,
  radius: number,
  turns: number,
  wireRadius: number,
  mat: THREE.Material,
  isInternal = true
): THREE.Mesh {
  const pts: THREE.Vector3[] = [];
  const totalSteps = turns * 12;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * turns * Math.PI * 2;
    const x = THREE.MathUtils.lerp(xStart, xEnd, t);
    pts.push(new THREE.Vector3(x, y + Math.cos(angle) * radius, z + Math.sin(angle) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, Math.max(48, totalSteps), wireRadius, 8, false);
  const mesh = new THREE.Mesh(geo, mat);
  tagPartMesh(mesh, parent.userData.partId, isInternal);
  parent.add(mesh);
  return mesh;
}

export function registerPart(model: BuiltWeaponModel, part: PartNode): void {
  model.parts.set(part.id, part);
  model.root.add(part.group);
}

export function finalizeModel(model: BuiltWeaponModel): BuiltWeaponModel {
  // Record actual home positions so animated parts stay relative to rest
  model.parts.forEach((p) => {
    p.homePos.copy(p.group.position);
    p.baseScale.copy(p.group.scale);
  });
  return model;
}
