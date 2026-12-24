import { useEffect, useImperativeHandle, useRef, forwardRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type {
  CameraPresetId,
  EnvironmentId,
  FinishId,
  WeaponSpec,
} from '../data/weapons';
import {
  type WeaponMaterials,
  applyFinishToGroup,
  createFloorTexture,
  createWeaponMaterials,
  disposeWeaponMaterials,
} from '../three/materials';
import { type BuiltWeaponModel, buildWeaponModel } from '../three/models';
import { soundEngine } from '../audio/soundEngine';

export type SimPhase =
  | 'idle'
  | 'countdown'
  | 'drop'
  | 'flash'
  | 'shockwave'
  | 'cloud'
  | 'aftermath';

export interface ArmoryViewportHandle {
  triggerFire: (lastRoundLock?: boolean) => void;
  triggerReload: () => void;
  triggerRackBolt: () => void;
  triggerNuclearSim: () => void;
  resetNuclearSim: () => void;
  clearDebris: () => void;
  captureSnapshot: () => string | null;
  setCameraPreset: (preset: CameraPresetId) => void;
  resetView: () => void;
}

export interface ArmoryViewportProps {
  weapon: WeaponSpec;
  finish: FinishId;
  environment: EnvironmentId;
  explodeAmount: number;
  removedParts: string[];
  selectedPartId: string | null;
  slideLockedOpen: boolean;
  scopeActive: boolean;
  scopeZoom: number;
  onSelectPart: (partId: string | null) => void;
  onHoverPart: (partId: string | null) => void;
  onTargetHit?: (hits: number) => void;
  onFlashChange?: (opacity: number) => void;
  onSimStatusChange?: (active: boolean) => void;
  onSimPhaseChange?: (phase: SimPhase, timeSec: number) => void;
  onHeatChange?: (heat: number) => void;
  onDebrisCountChange?: (count: number) => void;
}

// Module-level scratch math helpers (zero GC in render loop)
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _heatColor = new THREE.Color();

interface ShellCasing {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  settled: boolean;
  bounced: boolean;
}

interface Tracer {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  isRocket?: boolean;
}

interface Spark {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
}

interface SmokePuff {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  baseOpacity: number;
}

function disposeObjectTree(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
  });
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const ArmoryViewport = forwardRef<ArmoryViewportHandle, ArmoryViewportProps>(
  function ArmoryViewport(
    {
      weapon,
      finish,
      environment,
      explodeAmount,
      removedParts,
      selectedPartId,
      slideLockedOpen,
      scopeActive,
      scopeZoom,
      onSelectPart,
      onHoverPart,
      onTargetHit,
      onFlashChange,
      onSimStatusChange,
      onSimPhaseChange,
      onHeatChange,
      onDebrisCountChange,
    },
    ref
  ) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const [contextLost, setContextLost] = useState(false);

    const stateRef = useRef({
      weapon,
      finish,
      environment,
      explodeAmount,
      removedParts,
      selectedPartId,
      slideLockedOpen,
      scopeActive,
      scopeZoom,
      onSelectPart,
      onHoverPart,
      onTargetHit,
      onFlashChange,
      onSimStatusChange,
      onSimPhaseChange,
      onHeatChange,
      onDebrisCountChange,
    });
    stateRef.current = {
      weapon,
      finish,
      environment,
      explodeAmount,
      removedParts,
      selectedPartId,
      slideLockedOpen,
      scopeActive,
      scopeZoom,
      onSelectPart,
      onHoverPart,
      onTargetHit,
      onFlashChange,
      onSimStatusChange,
      onSimPhaseChange,
      onHeatChange,
      onDebrisCountChange,
    };

    const apiRef = useRef<ArmoryViewportHandle | null>(null);

    useImperativeHandle(ref, () => ({
      triggerFire: (lastLock) => apiRef.current?.triggerFire(lastLock),
      triggerReload: () => apiRef.current?.triggerReload(),
      triggerRackBolt: () => apiRef.current?.triggerRackBolt(),
      triggerNuclearSim: () => apiRef.current?.triggerNuclearSim(),
      resetNuclearSim: () => apiRef.current?.resetNuclearSim(),
      clearDebris: () => apiRef.current?.clearDebris(),
      captureSnapshot: () => apiRef.current?.captureSnapshot() ?? null,
      setCameraPreset: (p) => apiRef.current?.setCameraPreset(p),
      resetView: () => apiRef.current?.resetView(),
    }));

    const sceneRefs = useRef<{
      rebuildWeapon?: (w: WeaponSpec) => void;
      updateFinish?: (f: FinishId) => void;
      updateEnv?: (e: EnvironmentId) => void;
      updateHighlight?: (partId: string | null) => void;
    }>({});

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = detectSoftwareGl();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(
        container.clientWidth || window.innerWidth,
        container.clientHeight || window.innerHeight
      );
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      const handleLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleRestored = () => setContextLost(false);
      renderer.domElement.addEventListener('webglcontextlost', handleLost);
      renderer.domElement.addEventListener('webglcontextrestored', handleRestored);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0f1218);
      scene.fog = new THREE.FogExp2(0x0f1218, 0.045);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        42,
        (container.clientWidth || window.innerWidth) /
          Math.max(1, container.clientHeight || window.innerHeight),
        0.04,
        180
      );
      camera.position.set(0.65, 0.42, 1.35);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 0.35;
      controls.maxDistance = 72;
      controls.maxPolarAngle = Math.PI * 0.495;
      controls.target.set(0.05, 0.02, 0);

      // Atmospheric floating dust motes / wind particles
      const dustCount = 260;
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 28;
        dustPos[i * 3 + 1] = Math.random() * 8 - 0.3;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 32 - 4;
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      const dustMat = new THREE.PointsMaterial({
        color: 0xdccab2,
        size: 0.06,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      // Overhead shooting range light panels for realistic indoor bay atmosphere
      const rangeCeilingLights = new THREE.Group();
      const panelMat = new THREE.MeshBasicMaterial({ color: 0xf4ecd9 });
      [1.2, 3.6, 5.4].forEach((lx) => {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 1.8), panelMat);
        panel.position.set(lx, 2.7, 0);
        rangeCeilingLights.add(panel);
      });
      rangeCeilingLights.visible = false;
      scene.add(rangeCeilingLights);

      // Balanced 3-point warm/cool studio rig
      const hemi = new THREE.HemisphereLight(0xb8cbe8, 0x3b352d, 0.9);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.3);
      keyLight.position.set(4.5, 6.2, 4.2);
      keyLight.castShadow = !isSoftwareGl;
      if (!isSoftwareGl) {
        keyLight.shadow.mapSize.set(2048, 2048);
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 30;
        const d = 4.6;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x88aad9, 0.95);
      fillLight.position.set(-4.5, 2.6, -2.5);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffcf88, 0.9);
      rimLight.position.set(-1.5, 3.8, -4.5);
      scene.add(rimLight);

      const muzzleLight = new THREE.PointLight(0xffaa44, 0, 6.0, 2);
      scene.add(muzzleLight);

      const nukeLight = new THREE.PointLight(0xffaa55, 0, 80, 1.4);
      nukeLight.position.set(0, 3.2, -14);
      scene.add(nukeLight);

      // Floor & environments
      const floorTextures = {
        studio: createFloorTexture('studio'),
        range: createFloorTexture('range'),
        desert: createFloorTexture('desert'),
      };
      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      Object.values(floorTextures).forEach((t) => {
        t.anisotropy = maxAniso;
      });

      const floorMat = new THREE.MeshStandardMaterial({
        map: floorTextures.studio,
        roughness: 0.78,
        metalness: 0.14,
      });
      const floor = new THREE.Mesh(new THREE.CircleGeometry(64, 64), floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -0.48;
      floor.receiveShadow = true;
      scene.add(floor);

      // Pedestal ring (Studio & Atomic museum display)
      const pedestalGroup = new THREE.Group();
      const pedBase = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.24, 0.04, 64),
        new THREE.MeshStandardMaterial({
          color: 0x1a1e26,
          metalness: 0.65,
          roughness: 0.42,
        })
      );
      pedBase.position.y = -0.46;
      pedBase.receiveShadow = true;
      pedestalGroup.add(pedBase);

      const pedRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.16, 0.009, 12, 96),
        new THREE.MeshStandardMaterial({
          color: 0xd99326,
          metalness: 0.88,
          roughness: 0.28,
        })
      );
      pedRing.rotation.x = Math.PI / 2;
      pedRing.position.y = -0.438;
      pedestalGroup.add(pedRing);
      scene.add(pedestalGroup);

      // Shooting Range Steel Target down-range (+X)
      const rangeGroup = new THREE.Group();
      rangeGroup.position.set(5.4, -0.48, 0);
      const standBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.05, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x2a2f38, metalness: 0.7, roughness: 0.5 })
      );
      standBase.position.y = 0.025;
      rangeGroup.add(standBase);
      const standPost = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.58, 0.05),
        new THREE.MeshStandardMaterial({ color: 0x3b414c, metalness: 0.7, roughness: 0.5 })
      );
      standPost.position.y = 0.31;
      rangeGroup.add(standPost);

      const targetPivot = new THREE.Group();
      targetPivot.position.set(0, 0.56, 0);
      const targetPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.32, 0.028, 32),
        new THREE.MeshStandardMaterial({ color: 0xd8dce3, metalness: 0.78, roughness: 0.36 })
      );
      targetPlate.rotation.z = Math.PI / 2;
      targetPlate.castShadow = true;
      targetPlate.receiveShadow = true;
      targetPivot.add(targetPlate);

      const bullOuter = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.012, 10, 32),
        new THREE.MeshStandardMaterial({ color: 0xc93b2b, roughness: 0.6 })
      );
      bullOuter.rotation.y = Math.PI / 2;
      bullOuter.position.x = -0.016;
      targetPivot.add(bullOuter);

      const bullCenter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.032, 24),
        new THREE.MeshStandardMaterial({ color: 0xd99326, roughness: 0.45 })
      );
      bullCenter.rotation.z = Math.PI / 2;
      targetPivot.add(bullCenter);

      // Bullet hole impact decal container on target
      const impactMarksGroup = new THREE.Group();
      targetPivot.add(impactMarksGroup);
      const markGeo = new THREE.CircleGeometry(0.016, 10);
      const markMat = new THREE.MeshBasicMaterial({
        color: 0x111317,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });

      rangeGroup.add(targetPivot);
      scene.add(rangeGroup);

      // Desert mesas + warning beacon towers for atomic test range
      const desertGroup = new THREE.Group();
      const mesaMat = new THREE.MeshStandardMaterial({
        color: 0x8f6b47,
        roughness: 0.94,
        metalness: 0.02,
      });
      const mesaPositions: Array<[number, number, number, number]> = [
        [16, 1.8, -15, 5.2],
        [-18, 2.2, -16, 6.0],
        [20, 1.4, 14, 4.4],
        [-16, 1.6, 16, 4.8],
        [0, 2.8, -28, 8.2],
      ];
      mesaPositions.forEach(([mx, mh, mz, mr]) => {
        const mesa = new THREE.Mesh(
          new THREE.CylinderGeometry(mr * 0.62, mr, mh * 2, 11),
          mesaMat
        );
        mesa.position.set(mx, mh - 0.48, mz);
        desertGroup.add(mesa);
      });

      // Two warning beacon towers flanking Ground Zero
      const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff3b24 });
      const towerMat = new THREE.MeshStandardMaterial({ color: 0x4b4e54, metalness: 0.6, roughness: 0.55 });
      const beacons: THREE.Mesh[] = [];
      [-5.5, 5.5].forEach((tx) => {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, 3.2, 8), towerMat);
        tower.position.set(tx, 1.12, -12);
        desertGroup.add(tower);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), beaconMat);
        lamp.position.set(tx, 2.8, -12);
        desertGroup.add(lamp);
        beacons.push(lamp);
      });

      // Ground Zero painted concentric target rings on desert sand
      const gzRingMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      [1.8, 3.8, 6.2].forEach((r) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.08, r, 48), gzRingMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(0, -0.455, -14);
        desertGroup.add(ring);
      });

      desertGroup.visible = false;
      scene.add(desertGroup);

      // Shared weapon materials
      const mats: WeaponMaterials = createWeaponMaterials(maxAniso, isSoftwareGl);

      const weaponPivot = new THREE.Group();
      scene.add(weaponPivot);

      let currentModel: BuiltWeaponModel | null = null;
      let muzzleFlashTimer = 0;

      // Dual-layer muzzle flash (outer orange blast + inner white-gold hot core)
      const flashGroup = new THREE.Group();
      const outerFlashGeo = new THREE.ConeGeometry(0.11, 0.34, 7, 1, true);
      outerFlashGeo.rotateZ(-Math.PI / 2);
      const outerFlashMat = new THREE.MeshBasicMaterial({
        color: 0xff8c2a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const outerFlashMesh = new THREE.Mesh(outerFlashGeo, outerFlashMat);
      flashGroup.add(outerFlashMesh);

      const innerFlashGeo = new THREE.ConeGeometry(0.055, 0.2, 6, 1, true);
      innerFlashGeo.rotateZ(-Math.PI / 2);
      const innerFlashMat = new THREE.MeshBasicMaterial({
        color: 0xfff5d4,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const innerFlashMesh = new THREE.Mesh(innerFlashGeo, innerFlashMat);
      innerFlashMesh.position.x = -0.04;
      flashGroup.add(innerFlashMesh);
      scene.add(flashGroup);

      // RPG-7 rear backblast flash
      const backblastGeo = new THREE.ConeGeometry(0.16, 0.65, 8, 1, true);
      backblastGeo.rotateZ(Math.PI / 2);
      const backblastMesh = new THREE.Mesh(backblastGeo, outerFlashMat);
      backblastMesh.visible = false;
      scene.add(backblastMesh);

      // ========== FULL 6-PHASE ATOMIC TEST VISUAL GROUP ==========
      const nukeGroup = new THREE.Group();
      nukeGroup.position.set(0, -0.48, -14);
      nukeGroup.visible = false;

      // Falling parachute exhibit assembly (Phase 2: Drop)
      const dropRig = new THREE.Group();
      const canopy = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
        new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.85, side: THREE.DoubleSide })
      );
      canopy.position.y = 2.4;
      dropRig.add(canopy);
      const cordMat = new THREE.LineBasicMaterial({ color: 0xd0c9bc, transparent: true, opacity: 0.7 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const pts = [
          new THREE.Vector3(Math.cos(a) * 1.12, 2.4, Math.sin(a) * 1.12),
          new THREE.Vector3(0, 0.4, 0),
        ];
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), cordMat);
        dropRig.add(line);
      }
      const dropBody = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.2, 0.58, 8, 16),
        new THREE.MeshStandardMaterial({ color: 0x5c646d, metalness: 0.65, roughness: 0.35 })
      );
      dropRig.add(dropBody);
      dropRig.visible = false;
      nukeGroup.add(dropRig);

      // Fireball plasma core
      const fireballMat = new THREE.MeshBasicMaterial({
        color: 0xffeba8,
        transparent: true,
        opacity: 0.95,
      });
      const fireball = new THREE.Mesh(new THREE.SphereGeometry(1.0, 28, 22), fireballMat);
      nukeGroup.add(fireball);

      // Swirling Mushroom Cap (layered torus + upper dome + dark smoke brow)
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xdcc5aa,
        emissive: 0xff5f14,
        emissiveIntensity: 1.0,
        roughness: 0.95,
        transparent: true,
        opacity: 0.92,
      });
      const capTorus = new THREE.Mesh(new THREE.TorusGeometry(2.1, 1.05, 18, 36), capMat);
      capTorus.rotation.x = Math.PI / 2;
      nukeGroup.add(capTorus);

      const capDomeMat = new THREE.MeshStandardMaterial({
        color: 0xbcae9e,
        emissive: 0xd9480f,
        emissiveIntensity: 0.65,
        roughness: 0.96,
        transparent: true,
        opacity: 0.9,
      });
      const capDome = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 18), capDomeMat);
      nukeGroup.add(capDome);

      // Stem smoke column
      const stemMat = new THREE.MeshStandardMaterial({
        color: 0x9b8c7c,
        emissive: 0x993a0c,
        emissiveIntensity: 0.45,
        roughness: 0.98,
        transparent: true,
        opacity: 0.9,
      });
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 1.35, 1, 22), stemMat);
      nukeGroup.add(stem);

      // Base surge dust ring (Mach stem sweeping desert sand)
      const dustWallMat = new THREE.MeshStandardMaterial({
        color: 0xc2a27a,
        roughness: 1.0,
        transparent: true,
        opacity: 0.72,
      });
      const dustWall = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.34, 12, 48), dustWallMat);
      dustWall.rotation.x = Math.PI / 2;
      dustWall.position.y = 0.25;
      nukeGroup.add(dustWall);

      // Sharp white Mach stem shockwave ring
      const shockMat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const shockRing = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 56), shockMat);
      shockRing.rotation.x = -Math.PI / 2;
      shockRing.position.y = 0.1;
      nukeGroup.add(shockRing);

      // Wilson condensation cloud halo ring
      const wilsonMat = new THREE.MeshBasicMaterial({
        color: 0xf4f6f9,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const wilsonRing = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.38, 14, 48), wilsonMat);
      wilsonRing.rotation.x = Math.PI / 2;
      nukeGroup.add(wilsonRing);

      // Permanent scorched ground crater with glowing ember rim (Phase 6: Aftermath)
      const craterGroup = new THREE.Group();
      const craterFloor = new THREE.Mesh(
        new THREE.CircleGeometry(3.4, 40),
        new THREE.MeshStandardMaterial({
          color: 0x1b1714,
          roughness: 1.0,
          metalness: 0.05,
        })
      );
      craterFloor.rotation.x = -Math.PI / 2;
      craterFloor.position.y = 0.03;
      craterGroup.add(craterFloor);

      const craterRimMat = new THREE.MeshStandardMaterial({
        color: 0x3b2c20,
        emissive: 0xff4c12,
        emissiveIntensity: 0.75,
        roughness: 0.92,
      });
      const craterRim = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.34, 12, 42), craterRimMat);
      craterRim.rotation.x = Math.PI / 2;
      craterRim.position.y = 0.06;
      craterGroup.add(craterRim);
      craterGroup.visible = false;
      nukeGroup.add(craterGroup);

      scene.add(nukeGroup);

      // Particle pools
      const shells: ShellCasing[] = [];
      const tracers: Tracer[] = [];
      const sparks: Spark[] = [];
      const smokes: SmokePuff[] = [];

      const shellGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 0.034, 10);
      const shotgunShellGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.044, 12);
      const shotgunShellMat = new THREE.MeshStandardMaterial({ color: 0xb82b23, roughness: 0.45 });
      const tracerGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.38, 6);
      tracerGeo.rotateZ(Math.PI / 2);
      const tracerMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
      const rocketGeo = new THREE.ConeGeometry(0.045, 0.32, 12);
      rocketGeo.rotateZ(-Math.PI / 2);
      const sparkGeo = new THREE.BoxGeometry(0.012, 0.012, 0.012);
      const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffc355 });
      const smokeGeo = new THREE.SphereGeometry(0.06, 8, 8);

      const selectBox = new THREE.BoxHelper(
        new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1)),
        0xe59b2d
      );
      selectBox.visible = false;
      scene.add(selectBox);

      // Animation state
      let currentExplode = stateRef.current.explodeAmount;
      let recoilPos = 0;
      let recoilVel = 0;
      let recoilPitch = 0;
      let boltAnim = 0;
      let magAnim = 0;
      let pumpAnim = 0;
      let triggerAnim = 0;
      let slideLockBlend = 0; // 0 closed, 1 locked open rearward
      let barrelHeat = 0; // 0 cold -> 1 red-hot
      let smokeResidualTimer = 0;
      let targetSway = 0;
      let targetSwayVel = 0;
      let hitsCount = 0;
      let cameraShake = 0;

      // Full 6-phase atomic sequence timer
      // -1 inactive; >=0 active seconds (0..5 countdown, 5..7.6 drop, 7.6..8.4 flash, 8.4..11.5 shockwave, 11.5..18 cloud, 18+ aftermath)
      let nukeSeqTime = -1;
      let nukeScale = 1.0;
      let lastBeepInt = -1;
      let dropWhistlePlayed = false;
      let boomPlayed = false;
      let waveShakeDone = false;
      let lastPhase: SimPhase = 'idle';
      let lastReportedHeat = 0;

      let camTransitionActive = false;
      controls.addEventListener('start', () => {
        camTransitionActive = false;
      });

      function emitPhase(phase: SimPhase, sec: number): void {
        if (phase !== lastPhase || phase === 'countdown') {
          lastPhase = phase;
          stateRef.current.onSimPhaseChange?.(phase, sec);
        }
      }

      function clearDebris(): void {
        shells.forEach((s) => scene.remove(s.mesh));
        shells.length = 0;
        while (impactMarksGroup.children.length > 0) {
          impactMarksGroup.remove(impactMarksGroup.children[0]);
        }
        stateRef.current.onDebrisCountChange?.(0);
      }

      function setCameraPreset(preset: CameraPresetId): void {
        const w = stateRef.current.weapon;
        const d = w.cameraDistance;
        _camGoalTarget.set(0.04, w.isAtomic ? 0.1 : 0.02, 0);
        if (preset === 'side') {
          _camGoalPos.set(0.05, 0.08, d * 1.15);
        } else if (preset === 'top') {
          _camGoalPos.set(0.05, d * 1.25, 0.15);
        } else if (preset === 'front') {
          _camGoalPos.set(d * 1.18, 0.18, 0.35);
        } else {
          _camGoalPos.set(d * 0.52, d * 0.34, d * 1.02);
        }
        camTransitionActive = true;
      }

      function rebuildWeapon(w: WeaponSpec): void {
        if (currentModel) {
          weaponPivot.remove(currentModel.root);
          disposeObjectTree(currentModel.root);
          currentModel = null;
        }
        currentModel = buildWeaponModel(w, mats);
        weaponPivot.add(currentModel.root);
        applyFinishToGroup(currentModel.root, stateRef.current.finish, mats);
        currentExplode = stateRef.current.explodeAmount;
        selectBox.visible = false;
        muzzleFlashTimer = 0;
        recoilPos = 0;
        recoilPitch = 0;
        boltAnim = 0;
        magAnim = 0;
        pumpAnim = 0;
        slideLockBlend = 0;
        barrelHeat = 0;
        smokeResidualTimer = 0;
        mats.barrelMetal.emissive.setHex(0x000000);
        mats.barrelMetal.emissiveIntensity = 0;
        stateRef.current.onHeatChange?.(0);
        clearDebris();
        setCameraPreset('perspective');
      }

      function updateEnv(env: EnvironmentId): void {
        soundEngine.environment = env;
        floorMat.map = floorTextures[env];
        floorMat.needsUpdate = true;
        if (env === 'desert') {
          scene.background = new THREE.Color(0xc89d6d);
          scene.fog = new THREE.FogExp2(0xc89d6d, 0.015);
          hemi.color.setHex(0xfff1dc);
          hemi.groundColor.setHex(0x9a754c);
          hemi.intensity = 1.15;
          dustMat.color.setHex(0xe8cfa8);
          dustMat.opacity = 0.52;
          pedestalGroup.visible = false;
          desertGroup.visible = true;
          rangeGroup.visible = false;
          rangeCeilingLights.visible = false;
        } else if (env === 'range') {
          scene.background = new THREE.Color(0x16191f);
          scene.fog = new THREE.FogExp2(0x16191f, 0.036);
          hemi.color.setHex(0xc2d4ec);
          hemi.groundColor.setHex(0x2d2926);
          hemi.intensity = 0.92;
          dustMat.color.setHex(0x9aa4b2);
          dustMat.opacity = 0.28;
          pedestalGroup.visible = false;
          desertGroup.visible = false;
          rangeGroup.visible = true;
          rangeCeilingLights.visible = true;
        } else {
          scene.background = new THREE.Color(0x0f1218);
          scene.fog = new THREE.FogExp2(0x0f1218, 0.042);
          hemi.color.setHex(0xb8cbe8);
          hemi.groundColor.setHex(0x3b352d);
          hemi.intensity = 0.9;
          dustMat.color.setHex(0xbec8d8);
          dustMat.opacity = 0.22;
          pedestalGroup.visible = true;
          desertGroup.visible = false;
          rangeGroup.visible = true;
          rangeCeilingLights.visible = false;
        }
      }

      function spawnSparks(origin: THREE.Vector3, count: number, speed: number): void {
        for (let i = 0; i < count; i++) {
          const m = new THREE.Mesh(sparkGeo, sparkMat);
          m.position.copy(origin);
          scene.add(m);
          sparks.push({
            mesh: m,
            vel: new THREE.Vector3(
              (Math.random() - 0.5) * speed,
              Math.random() * speed * 0.75 + 0.4,
              (Math.random() - 0.5) * speed
            ),
            age: 0,
            maxAge: 0.25 + Math.random() * 0.25,
          });
        }
      }

      function spawnSmoke(
        x: number,
        y: number,
        z: number,
        vx: number,
        vy: number,
        vz: number,
        startScale: number,
        endScale: number,
        maxAge: number,
        colorHex = 0x9ea5ae,
        baseOpacity = 0.36
      ): void {
        if (smokes.length > 65) return;
        const smMat = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: baseOpacity,
          depthWrite: false,
        });
        const m = new THREE.Mesh(smokeGeo, smMat);
        m.position.set(x, y, z);
        m.scale.setScalar(startScale);
        scene.add(m);
        smokes.push({
          mesh: m,
          vel: new THREE.Vector3(vx, vy, vz),
          age: 0,
          maxAge,
          startScale,
          endScale,
          baseOpacity,
        });
      }

      function triggerFire(lastRoundLock = false): void {
        const w = stateRef.current.weapon;
        if (w.isAtomic) {
          triggerNuclearSim();
          return;
        }

        soundEngine.playGunshot(w.soundProfile, lastRoundLock);
        triggerAnim = 1.0;

        // Heat up barrel realistically
        barrelHeat = Math.min(1, barrelHeat + (w.id === 'awp' || w.id === 'm870' ? 0.2 : 0.085));
        smokeResidualTimer = 3.2;

        // Recoil physics
        const heavy =
          w.id === 'awp' || w.id === 'm870' || w.id === 'deagle' || w.id === 'rpg7' || w.id === 'svd';
        recoilVel = heavy ? -1.48 : -0.84;
        recoilPitch = Math.min(0.3, recoilPitch + (heavy ? 0.14 : 0.055));
        cameraShake = Math.max(cameraShake, heavy ? 0.048 : 0.02);

        boltAnim = 1.0;
        if (w.isPumpAction) pumpAnim = 1.0;

        // Dual-layer muzzle flash
        const mp = w.muzzlePos;
        flashGroup.position.set(mp[0] + 0.16, mp[1], mp[2]);
        flashGroup.scale.setScalar(heavy ? 1.55 : 1.0);
        flashGroup.rotation.x = Math.random() * Math.PI * 2;
        muzzleLight.position.set(mp[0] + 0.14, mp[1], mp[2]);
        muzzleFlashTimer = 0.068;

        // RPG backblast flame & dense smoke
        if (w.isLauncher) {
          backblastMesh.visible = true;
          backblastMesh.position.set(-0.92, 0.04, 0);
          spawnSmoke(-0.72, 0.04, 0, -2.5, 0.6, (Math.random() - 0.5) * 0.6, 2.2, 5.2, 1.8, 0xbab3a8, 0.5);
        }

        // Muzzle & chamber propellant smoke puffs
        spawnSmoke(
          mp[0] + 0.08,
          mp[1],
          mp[2],
          1.2,
          0.35 + Math.random() * 0.2,
          (Math.random() - 0.5) * 0.25,
          0.55,
          2.2,
          1.2,
          0xb4bbc4,
          0.35
        );
        if (!w.isLauncher) {
          spawnSmoke(
            w.ejectionPos[0],
            w.ejectionPos[1] + 0.01,
            w.ejectionPos[2],
            0.05,
            0.48,
            0.32,
            0.35,
            1.4,
            0.95,
            0xc8cdd4,
            0.3
          );
        }

        // Persistent spent brass / shotgun casings on the floor
        if (!w.isLauncher) {
          if (shells.length >= 40) {
            const oldest = shells.shift();
            if (oldest) scene.remove(oldest.mesh);
          }
          const isShotgun = w.id === 'm870';
          const casing = new THREE.Mesh(
            isShotgun ? shotgunShellGeo : shellGeo,
            isShotgun ? shotgunShellMat : mats.brass
          );
          casing.position.set(w.ejectionPos[0], w.ejectionPos[1], w.ejectionPos[2]);
          casing.castShadow = true;
          scene.add(casing);
          shells.push({
            mesh: casing,
            vel: new THREE.Vector3(
              -0.38 + (Math.random() - 0.5) * 0.45,
              1.12 + Math.random() * 0.5,
              1.1 + Math.random() * 0.42
            ),
            rotVel: new THREE.Vector3(
              (Math.random() - 0.5) * 28,
              (Math.random() - 0.5) * 22,
              (Math.random() - 0.5) * 28
            ),
            settled: false,
            bounced: false,
          });
          stateRef.current.onDebrisCountChange?.(shells.length);
        }

        // Tracer or RPG rocket flying down-range
        const proj = new THREE.Mesh(
          w.isLauncher ? rocketGeo : tracerGeo,
          w.isLauncher ? mats.warheadGreen : tracerMat
        );
        proj.position.set(mp[0], mp[1], mp[2]);
        scene.add(proj);
        tracers.push({
          mesh: proj,
          vel: new THREE.Vector3(w.isLauncher ? 13 : 38, 0, 0),
          age: 0,
          maxAge: 0.72,
          isRocket: Boolean(w.isLauncher),
        });

        _v1.set(mp[0], mp[1], mp[2]);
        spawnSparks(_v1, w.isLauncher ? 16 : 8, 3.6);
      }

      function triggerReload(): void {
        if (stateRef.current.weapon.isAtomic) return;
        soundEngine.playReload();
        magAnim = 1.0;
        slideLockBlend = 0;
      }

      function triggerRackBolt(): void {
        if (stateRef.current.weapon.isAtomic) return;
        soundEngine.playBoltRack();
        boltAnim = 1.0;
        slideLockBlend = 0;
        if (stateRef.current.weapon.isPumpAction) pumpAnim = 1.0;
      }

      function triggerNuclearSim(): void {
        const w = stateRef.current.weapon;
        nukeScale = w.id === 'tsar_bomba' ? 1.55 : w.id === 'fat_man' ? 1.18 : 0.95;
        nukeSeqTime = 0;
        lastBeepInt = -1;
        dropWhistlePlayed = false;
        boomPlayed = false;
        waveShakeDone = false;
        lastPhase = 'idle';

        nukeGroup.visible = true;
        dropRig.visible = false;
        craterGroup.visible = false;
        fireball.visible = false;
        capTorus.visible = false;
        capDome.visible = false;
        stem.visible = false;
        shockRing.visible = false;
        dustWall.visible = false;
        wilsonRing.visible = false;

        updateEnv('desert');
        soundEngine.playTestSiren(4.8);
        // Aim OrbitControls target directly onto Ground Zero (0, 2, -14) so mouse zoom/orbit focuses cleanly on the blast site!
        _camGoalTarget.set(0, 2.0 * nukeScale, -14);
        _camGoalPos.set(9.5, 4.2, 11.5);
        camTransitionActive = true;
        stateRef.current.onSimStatusChange?.(true);
        emitPhase('countdown', 5);
      }

      function resetNuclearSim(): void {
        nukeSeqTime = -1;
        nukeGroup.visible = false;
        dropRig.visible = false;
        craterGroup.visible = false;
        nukeLight.intensity = 0;
        stateRef.current.onFlashChange?.(0);
        stateRef.current.onSimStatusChange?.(false);
        emitPhase('idle', 0);
        updateEnv(stateRef.current.environment);
        setCameraPreset('perspective');
      }

      function captureSnapshot(): string | null {
        try {
          renderer.render(scene, camera);
          return renderer.domElement.toDataURL('image/png');
        } catch {
          return null;
        }
      }

      apiRef.current = {
        triggerFire,
        triggerReload,
        triggerRackBolt,
        triggerNuclearSim,
        resetNuclearSim,
        clearDebris,
        captureSnapshot,
        setCameraPreset,
        resetView: () => setCameraPreset('perspective'),
      };

      sceneRefs.current.rebuildWeapon = rebuildWeapon;
      sceneRefs.current.updateFinish = (f) => {
        if (currentModel) applyFinishToGroup(currentModel.root, f, mats);
      };
      sceneRefs.current.updateEnv = updateEnv;
      sceneRefs.current.updateHighlight = (partId) => {
        if (!currentModel || !partId) {
          selectBox.visible = false;
          return;
        }
        const node = currentModel.parts.get(partId);
        if (!node || !node.group.visible) {
          selectBox.visible = false;
          return;
        }
        selectBox.setFromObject(node.group);
        selectBox.visible = true;
      };

      // Initial build
      rebuildWeapon(stateRef.current.weapon);
      updateEnv(stateRef.current.environment);

      // Raycasting
      const raycaster = new THREE.Raycaster();
      raycaster.layers.set(1);
      const pointer = new THREE.Vector2();
      let downPos = { x: 0, y: 0 };
      let lastMoveTime = 0;

      const updatePointer = (ev: PointerEvent) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      };

      const onPointerDown = (ev: PointerEvent) => {
        downPos = { x: ev.clientX, y: ev.clientY };
      };
      const onPointerMove = (ev: PointerEvent) => {
        const now = performance.now();
        if (now - lastMoveTime < 55) return;
        lastMoveTime = now;
        if (!currentModel) return;
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(currentModel.root.children, true);
        const visibleHit = hits.find(
          (h) => h.object.visible && h.object.parent?.visible !== false
        );
        if (visibleHit && visibleHit.object.userData.partId) {
          renderer.domElement.style.cursor = 'pointer';
          stateRef.current.onHoverPart(visibleHit.object.userData.partId);
        } else {
          renderer.domElement.style.cursor = 'grab';
          stateRef.current.onHoverPart(null);
        }
      };
      const onPointerUp = (ev: PointerEvent) => {
        const dist = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
        if (dist > 6 || !currentModel) return;
        updatePointer(ev);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(currentModel.root.children, true);
        const visibleHit = hits.find(
          (h) => h.object.visible && h.object.parent?.visible !== false
        );
        if (visibleHit && visibleHit.object.userData.partId) {
          soundEngine.playSnap(true);
          stateRef.current.onSelectPart(visibleHit.object.userData.partId as string);
        } else {
          stateRef.current.onSelectPart(null);
        }
      };

      renderer.domElement.addEventListener('pointerdown', onPointerDown);
      renderer.domElement.addEventListener('pointermove', onPointerMove);
      renderer.domElement.addEventListener('pointerup', onPointerUp);

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = Math.max(1, container.clientHeight || window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();
      let frameId = 0;
      let disposed = false;

      function afterDraw(cb: () => void) {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      }

      if (!isSoftwareGl) renderer.compile(scene, camera);

      let wasScoped = false;

      const tick = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);

        // Sniper Scope / ADS camera zoom & target line-up
        const isScoped = stateRef.current.scopeActive && !stateRef.current.weapon.isAtomic;
        if (wasScoped && !isScoped) {
          rangeGroup.visible = stateRef.current.environment !== 'desert';
          setCameraPreset('perspective');
        }
        wasScoped = isScoped;

        const targetFov = isScoped
          ? THREE.MathUtils.clamp(42 / (stateRef.current.scopeZoom * 0.42), 6, 32)
          : 42;
        if (Math.abs(camera.fov - targetFov) > 0.08) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 10, dt);
          camera.updateProjectionMatrix();
        }
        weaponPivot.visible = !isScoped;

        if (isScoped) {
          rangeGroup.visible = true;
          camera.position.lerp(_v1.set(0.15, 0.09, 0.0), 1 - Math.exp(-8 * dt));
          controls.target.lerp(_v2.set(5.4, 0.08, 0.0), 1 - Math.exp(-8 * dt));
        } else if (camTransitionActive) {
          camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.0 * dt));
          controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.0 * dt));
          if (
            camera.position.distanceTo(_camGoalPos) < 0.02 &&
            controls.target.distanceTo(_camGoalTarget) < 0.02
          ) {
            camTransitionActive = false;
          }
        }

        // Gentle atmospheric wind drift on dust motes
        dustPoints.rotation.y += dt * 0.015;
        dustPoints.position.x = Math.sin(clock.elapsedTime * 0.12) * 0.8;

        if (cameraShake > 0.001) {
          camera.position.x += (Math.random() - 0.5) * cameraShake;
          camera.position.y += (Math.random() - 0.5) * cameraShake * 0.8;
          cameraShake = THREE.MathUtils.damp(cameraShake, 0, 5.5, dt);
        }

        // Recoil spring physics
        const stiffness = 190;
        const damping = 18;
        const accel = -stiffness * recoilPos - damping * recoilVel;
        recoilVel += accel * dt;
        recoilPos += recoilVel * dt;
        recoilPitch = THREE.MathUtils.damp(recoilPitch, 0, 11, dt);
        weaponPivot.position.set(recoilPos, 0, 0);
        weaponPivot.rotation.set(0, 0, recoilPitch);

        // Barrel heat glow cooling
        if (barrelHeat > 0.005) {
          barrelHeat = Math.max(0, barrelHeat - dt * 0.075);
          _heatColor.setRGB(
            barrelHeat * 1.15,
            Math.pow(barrelHeat, 2.1) * 0.55,
            Math.pow(barrelHeat, 3.2) * 0.1
          );
          mats.barrelMetal.emissive.copy(_heatColor);
          mats.barrelMetal.emissiveIntensity = barrelHeat * 1.85;
          if (Math.abs(barrelHeat - lastReportedHeat) > 0.03 || barrelHeat === 0) {
            lastReportedHeat = barrelHeat;
            stateRef.current.onHeatChange?.(barrelHeat);
          }
        }

        // Lingering barrel & chamber heat smoke after firing
        if (smokeResidualTimer > 0 && !stateRef.current.weapon.isAtomic) {
          smokeResidualTimer -= dt;
          if (Math.random() < dt * (4 + barrelHeat * 8)) {
            const mp = stateRef.current.weapon.muzzlePos;
            spawnSmoke(
              mp[0],
              mp[1] + 0.015,
              mp[2],
              (Math.random() - 0.5) * 0.12,
              0.38 + Math.random() * 0.18,
              (Math.random() - 0.5) * 0.12,
              0.28,
              1.15,
              1.4,
              0xbcc2ca,
              0.22
            );
          }
        }

        // Update exploded view & mechanical states
        if (currentModel) {
          currentExplode = THREE.MathUtils.damp(
            currentExplode,
            stateRef.current.explodeAmount,
            8.5,
            dt
          );
          const removedSet = stateRef.current.removedParts;

          currentModel.parts.forEach((node) => {
            node.group.visible = !removedSet.includes(node.id);
            node.group.position
              .copy(node.homePos)
              .addScaledVector(node.explodeOffset, currentExplode);
            if (node.explodeRot) {
              node.group.rotation.set(
                node.explodeRot.x * currentExplode,
                node.explodeRot.y * currentExplode,
                node.explodeRot.z * currentExplode
              );
            } else {
              node.group.rotation.set(0, 0, 0);
            }
          });

          // Slide/bolt locked open on last round!
          const targetLock = stateRef.current.slideLockedOpen ? 1 : 0;
          slideLockBlend = THREE.MathUtils.damp(slideLockBlend, targetLock, 12, dt);

          const travel = currentModel.boltTravel ?? 0.08;
          let cycleOffset = slideLockBlend * travel * 0.85;
          if (boltAnim > 0) {
            boltAnim = Math.max(0, boltAnim - dt * 5.8);
            cycleOffset = Math.max(cycleOffset, Math.sin(boltAnim * Math.PI) * travel);
          }
          if (currentModel.boltGroup) currentModel.boltGroup.position.x -= cycleOffset;
          if (currentModel.slideGroup) currentModel.slideGroup.position.x -= cycleOffset;

          if (pumpAnim > 0 && currentModel.pumpGroup) {
            pumpAnim = Math.max(0, pumpAnim - dt * 3.0);
            currentModel.pumpGroup.position.x -= Math.sin(pumpAnim * Math.PI) * 0.11;
          }
          if (magAnim > 0 && currentModel.magazineGroup) {
            magAnim = Math.max(0, magAnim - dt * 2.1);
            currentModel.magazineGroup.position.y -= Math.sin(magAnim * Math.PI) * 0.24;
          }
          if (triggerAnim > 0 && currentModel.triggerGroup) {
            triggerAnim = Math.max(0, triggerAnim - dt * 8.0);
            currentModel.triggerGroup.position.x -= Math.sin(triggerAnim * Math.PI) * 0.012;
          }
          if (currentModel.warheadGroup) {
            const rocketFlying = tracers.some((t) => t.isRocket);
            if (rocketFlying) currentModel.warheadGroup.visible = false;
          }
          if (selectBox.visible && stateRef.current.selectedPartId) {
            const node = currentModel.parts.get(stateRef.current.selectedPartId);
            if (node && node.group.visible) selectBox.setFromObject(node.group);
          }
        }

        // Muzzle flash fade
        if (muzzleFlashTimer > 0) {
          muzzleFlashTimer -= dt;
          const k = Math.max(0, muzzleFlashTimer / 0.068);
          outerFlashMat.opacity = k * 0.9;
          innerFlashMat.opacity = k * 0.98;
          muzzleLight.intensity = k * 18;
        } else {
          outerFlashMat.opacity = 0;
          innerFlashMat.opacity = 0;
          muzzleLight.intensity = 0;
          backblastMesh.visible = false;
        }

        // Target sway spring
        targetSwayVel += (-95 * targetSway - 8 * targetSwayVel) * dt;
        targetSway += targetSwayVel * dt;
        targetPivot.rotation.z = targetSway;

        // Persistent bouncing brass shells on floor
        for (let i = 0; i < shells.length; i++) {
          const s = shells[i];
          if (s.settled) continue;
          s.vel.y -= 9.8 * dt;
          s.mesh.position.addScaledVector(s.vel, dt);
          s.mesh.rotation.x += s.rotVel.x * dt;
          s.mesh.rotation.y += s.rotVel.y * dt;
          s.mesh.rotation.z += s.rotVel.z * dt;
          if (s.mesh.position.y < -0.468) {
            s.mesh.position.y = -0.468;
            s.vel.y = -s.vel.y * 0.34;
            s.vel.x *= 0.56;
            s.vel.z *= 0.56;
            s.rotVel.multiplyScalar(0.5);
            if (!s.bounced) {
              s.bounced = true;
              soundEngine.playShellClink();
            }
            if (Math.abs(s.vel.y) < 0.06 && s.vel.lengthSq() < 0.01) {
              s.settled = true;
              s.mesh.rotation.x = Math.PI / 2;
              s.mesh.rotation.z = Math.random() * Math.PI * 2;
            }
          }
        }

        // Tracers & persistent target impact marks
        for (let i = tracers.length - 1; i >= 0; i--) {
          const tr = tracers[i];
          tr.age += dt;
          tr.mesh.position.addScaledVector(tr.vel, dt);
          if (tr.isRocket && Math.random() > 0.25) {
            spawnSmoke(
              tr.mesh.position.x - 0.14,
              tr.mesh.position.y,
              tr.mesh.position.z,
              -0.4,
              0.2,
              0,
              0.8,
              2.8,
              1.1,
              0xc9c2b8,
              0.42
            );
          }
          if (rangeGroup.visible && tr.mesh.position.x >= 5.26) {
            _v2.set(5.3, tr.mesh.position.y, tr.mesh.position.z);
            spawnSparks(_v2, tr.isRocket ? 32 : 12, tr.isRocket ? 6.2 : 3.6);
            if (tr.isRocket) {
              spawnSmoke(5.3, 0.08, 0, 0, 1.2, 0, 2.2, 6.2, 2.1, 0x7a746c, 0.65);
            }
            // Add persistent bullet impact mark on target plate
            if (impactMarksGroup.children.length < 35) {
              const mark = new THREE.Mesh(markGeo, markMat);
              mark.rotation.y = -Math.PI / 2;
              mark.position.set(
                -0.018,
                (Math.random() - 0.5) * 0.24,
                (Math.random() - 0.5) * 0.24
              );
              impactMarksGroup.add(mark);
            }
            targetSwayVel = tr.isRocket ? -5.5 : -2.6;
            soundEngine.playTargetClang();
            hitsCount += 1;
            stateRef.current.onTargetHit?.(hitsCount);
            scene.remove(tr.mesh);
            tracers.splice(i, 1);
            continue;
          }
          if (tr.age > tr.maxAge) {
            scene.remove(tr.mesh);
            tracers.splice(i, 1);
          }
        }

        // Sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.age += dt;
          sp.vel.y -= 7.8 * dt;
          sp.mesh.position.addScaledVector(sp.vel, dt);
          sp.mesh.scale.setScalar(Math.max(0.01, 1 - sp.age / sp.maxAge));
          if (sp.age >= sp.maxAge) {
            scene.remove(sp.mesh);
            sparks.splice(i, 1);
          }
        }

        // Volumetric smoke puffs
        for (let i = smokes.length - 1; i >= 0; i--) {
          const sm = smokes[i];
          sm.age += dt;
          const k = Math.min(1, sm.age / sm.maxAge);
          sm.mesh.position.addScaledVector(sm.vel, dt);
          sm.vel.multiplyScalar(0.985);
          sm.mesh.scale.setScalar(THREE.MathUtils.lerp(sm.startScale, sm.endScale, k));
          (sm.mesh.material as THREE.MeshBasicMaterial).opacity =
            sm.baseOpacity * (1 - k);
          if (sm.age >= sm.maxAge) {
            scene.remove(sm.mesh);
            (sm.mesh.material as THREE.Material).dispose();
            smokes.splice(i, 1);
          }
        }

        // ========== 6-PHASE ATOMIC DESERT TEST TIMELINE ==========
        if (nukeSeqTime >= 0) {
          nukeSeqTime += dt;
          const s = nukeSeqTime;

          // Flashing red warning beacons during countdown & drop
          const beaconOn = s < 7.6 ? Math.sin(s * 9) > 0 : false;
          beaconMat.color.setHex(beaconOn ? 0xff2b14 : 0x4b2218);

          if (s < 5.0) {
            // PHASE 1: COUNTDOWN & SIREN (5..4..3..2..1)
            const remain = Math.ceil(5.0 - s);
            if (remain !== lastBeepInt && remain >= 1) {
              lastBeepInt = remain;
              soundEngine.playCountdownBeep(remain === 1);
              emitPhase('countdown', remain);
            }
          } else if (s < 7.6) {
            // PHASE 2: PARACHUTE DROP
            if (!dropWhistlePlayed) {
              dropWhistlePlayed = true;
              soundEngine.playFallingWhistle(2.5);
              emitPhase('drop', 0);
            }
            const k = (s - 5.0) / 2.6;
            dropRig.visible = true;
            dropRig.position.y = THREE.MathUtils.lerp(18, 2.2 * nukeScale, k * k * 0.55 + k * 0.45);
            dropRig.rotation.z = Math.sin(s * 3.5) * 0.08;
            canopy.scale.setScalar(THREE.MathUtils.clamp(k * 2.2, 0.3, 1.0));
          } else if (s < 8.4) {
            // PHASE 3: DOUBLE-PULSE BLINDING THERMAL FLASH
            if (!boomPlayed) {
              boomPlayed = true;
              dropRig.visible = false;
              fireball.visible = true;
              capTorus.visible = true;
              capDome.visible = true;
              stem.visible = true;
              shockRing.visible = true;
              dustWall.visible = true;
              wilsonRing.visible = true;
              craterGroup.visible = true;
              soundEngine.playNuclearDetonation(
                stateRef.current.weapon.id === 'tsar_bomba'
                  ? 'nuke_lg'
                  : stateRef.current.weapon.id === 'fat_man'
                    ? 'nuke_md'
                    : 'nuke_sm'
              );
              emitPhase('flash', 0);
            }
            const t = s - 7.6;
            // Realistic double-pulse atomic flash
            const pulse = t < 0.18 ? 1.0 : t < 0.34 ? 0.45 : Math.max(0, 1.0 - (t - 0.34) * 1.9);
            stateRef.current.onFlashChange?.(pulse * 0.96);
            nukeLight.intensity = 22 * pulse + 8;
            fireball.scale.setScalar((0.9 + t * 2.8) * nukeScale);
            fireball.position.y = 1.6 * nukeScale;
          } else {
            // Detonation elapsed seconds (t >= 0)
            const t = s - 7.6;
            if (t < 4.2) {
              emitPhase('shockwave', t);
            } else if (t < 10.6) {
              emitPhase('cloud', t);
            } else {
              emitPhase('aftermath', t);
            }

            // Flash fades out cleanly
            stateRef.current.onFlashChange?.(Math.max(0, 0.55 - (t - 0.8) * 0.45));

            // Realistic delayed shockwave arrival camera shake
            if (t > 1.05 && !waveShakeDone) {
              waveShakeDone = true;
              cameraShake = 0.28 * nukeScale;
            }

            const riseH = Math.min(12.2 * nukeScale, Math.pow(t, 0.76) * 3.7 * nukeScale);
            const capR = Math.min(1.85 * nukeScale, (0.48 + t * 0.32) * nukeScale);
            const glowFade = Math.max(0.08, 1 - t * 0.085);

            // Fireball
            fireball.position.y = Math.max(1.0, riseH * 0.92);
            fireball.scale.setScalar(
              Math.max(0.1, (1.25 + Math.min(t, 3.0) * 0.65) * nukeScale * Math.max(0.22, 1 - t * 0.075))
            );
            fireballMat.opacity = Math.max(0, 0.95 - t * 0.11);

            // Mushroom cap layers
            capTorus.position.y = riseH;
            capTorus.scale.set(capR, capR, capR * 0.85);
            capDome.position.y = riseH + 0.52 * capR;
            capDome.scale.set(capR * 1.18, capR * 0.66, capR * 1.18);
            capMat.emissiveIntensity = glowFade * 1.2;
            capDomeMat.emissiveIntensity = glowFade * 0.7;

            // Towering stem
            stem.scale.set(
              0.82 * nukeScale + t * 0.07,
              Math.max(0.6, riseH),
              0.82 * nukeScale + t * 0.07
            );
            stem.position.y = Math.max(0.3, riseH * 0.5);
            stemMat.emissiveIntensity = glowFade * 0.55;

            // Expanding ground Mach stem shockwave ring + dust wall
            const ringScale = 0.8 + t * 7.2 * nukeScale;
            shockRing.scale.setScalar(ringScale);
            shockMat.opacity = Math.max(0, 0.78 - t * 0.1);

            dustWall.scale.set(ringScale * 0.78, ringScale * 0.78, 1.0 + t * 0.25);
            dustWallMat.opacity = Math.max(0, 0.75 - t * 0.08);

            // Wilson condensation halo ring (appears mid-shockwave, dissolves softly)
            const wAlpha = t < 1.2 ? t / 1.2 : Math.max(0, 1 - (t - 2.2) * 0.24);
            wilsonRing.position.y = Math.max(1.8, riseH * 0.62);
            wilsonRing.scale.setScalar(0.85 + t * 0.24 * nukeScale);
            wilsonMat.opacity = Math.min(0.68, wAlpha * 0.68);

            // Crater rim slowly cools from molten orange to dark basalt
            craterRimMat.emissiveIntensity = Math.max(0.18, 1.2 - t * 0.06);
            nukeLight.intensity = 14 * glowFade;

            // Drifting glowing ash / ember puffs during cloud & aftermath
            if (t > 2.5 && Math.random() < dt * 3.5) {
              spawnSmoke(
                (Math.random() - 0.5) * 4,
                0.2,
                -14 + (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 0.6,
                1.4 + Math.random() * 0.8,
                (Math.random() - 0.5) * 0.6,
                3.5,
                9.5,
                3.5,
                0x5a5047,
                0.32
              );
            }

            if (t > 24) nukeSeqTime = 24 + 7.6;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('resize', onResize);
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.removeEventListener('webglcontextlost', handleLost);
        renderer.domElement.removeEventListener('webglcontextrestored', handleRestored);
        controls.dispose();
        if (currentModel) disposeObjectTree(currentModel.root);
        Object.values(floorTextures).forEach((t) => t.dispose());
        floorMat.dispose();
        shellGeo.dispose();
        shotgunShellGeo.dispose();
        shotgunShellMat.dispose();
        tracerGeo.dispose();
        tracerMat.dispose();
        rocketGeo.dispose();
        sparkGeo.dispose();
        sparkMat.dispose();
        smokeGeo.dispose();
        outerFlashGeo.dispose();
        outerFlashMat.dispose();
        innerFlashGeo.dispose();
        innerFlashMat.dispose();
        backblastGeo.dispose();
        markGeo.dispose();
        markMat.dispose();
        dustGeo.dispose();
        dustMat.dispose();
        panelMat.dispose();
        disposeObjectTree(rangeCeilingLights);
        envTex.dispose();
        disposeWeaponMaterials(mats);
        renderer.dispose();
      };
    }, []);

    useEffect(() => {
      sceneRefs.current.rebuildWeapon?.(weapon);
    }, [weapon]);

    useEffect(() => {
      sceneRefs.current.updateFinish?.(finish);
    }, [finish]);

    useEffect(() => {
      sceneRefs.current.updateEnv?.(environment);
    }, [environment]);

    useEffect(() => {
      sceneRefs.current.updateHighlight?.(selectedPartId);
    }, [selectedPartId, removedParts, explodeAmount]);

    return (
      <div className="relative w-full h-full">
        <div ref={mountRef} className="w-full h-full touch-none" />
        {contextLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0e1116] text-[#f1f3f5] z-40">
            <div className="text-center max-w-sm px-6">
              <p className="font-display text-2xl font-semibold mb-2">
                3D grafik kontekst vaqtincha uzildi
              </p>
              <p className="text-sm text-[#9aa1ad]">
                Sahifani yangilang yoki brauzerda WebGL yoqilganligini tekshiring.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
);
