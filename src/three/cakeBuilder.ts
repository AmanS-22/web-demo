import * as THREE from 'three';
import { CAKE_FLAVORS } from '../data/catalog';
import type { Cake3DConfig, StandMaterial } from '../types/store';

export interface AnimatedPart {
  object: THREE.Object3D;
  baseY: number;
  explodeOffsetY: number;
}

export interface FlameRef {
  mesh: THREE.Mesh;
  outerMesh: THREE.Mesh;
  baseScaleY: number;
  phase: number;
}

export interface BuiltCake {
  root: THREE.Group;
  animatedParts: AnimatedPart[];
  flames: FlameRef[];
  flameLight: THREE.PointLight | null;
  dispose: () => void;
}

// Deterministic pseudo-random helper so thumbnails and live 3D match identically
function seeded(index: number): number {
  const x = Math.sin(index * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function createMarbleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#F2EDE6';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle mineral clouds
  for (let i = 0; i < 24; i++) {
    const x = seeded(i * 3) * 512;
    const y = seeded(i * 3 + 1) * 512;
    const r = 60 + seeded(i * 3 + 2) * 120;
    const grad = ctx.createRadialGradient(x, y, 5, x, y, r);
    grad.addColorStop(0, 'rgba(205, 196, 186, 0.18)');
    grad.addColorStop(1, 'rgba(242, 237, 230, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }

  // Organic veins
  for (let v = 0; v < 14; v++) {
    ctx.beginPath();
    let x = seeded(v * 7) * 512;
    let y = 0;
    ctx.moveTo(x, y);
    for (let step = 0; step < 18; step++) {
      x += (seeded(v * 31 + step) - 0.45) * 42;
      y += 512 / 18;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 3 === 0 ? 'rgba(148, 138, 128, 0.25)' : 'rgba(182, 172, 162, 0.18)';
    ctx.lineWidth = 0.8 + seeded(v) * 2.2;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWalnutTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5D3C29';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 120; i++) {
    const y = (i / 120) * 512;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin(x * 0.02 + i * 0.5) * 4;
      ctx.lineTo(x, y + wave);
    }
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(42, 24, 14, 0.22)' : 'rgba(128, 86, 58, 0.16)';
    ctx.lineWidth = 1.5 + seeded(i) * 3;
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpongeTexture(baseHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Baked crumb pores
  for (let i = 0; i < 1400; i++) {
    const x = seeded(i * 5) * 256;
    const y = seeded(i * 5 + 1) * 256;
    const r = 0.6 + seeded(i * 5 + 2) * 1.8;
    ctx.fillStyle =
      i % 3 === 0 ? 'rgba(60, 32, 16, 0.14)' : 'rgba(255, 245, 225, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOmbreTexture(topHex: string, bottomHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.55, topHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaqueTexture(text: string, darkChocolate: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 220;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = darkChocolate ? '#261712' : '#FAF3E7';
  ctx.fillRect(0, 0, 512, 220);

  // Subtle gold inner frame
  ctx.strokeStyle = '#D4A853';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 480, 188);

  ctx.strokeStyle = 'rgba(212, 168, 83, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 460, 168);

  // Typography
  const cleanText = (text || 'Velvet & Crumb').trim().slice(0, 24);
  ctx.fillStyle = darkChocolate ? '#F3DFC1' : '#3C2419';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const fontSize = cleanText.length > 16 ? 38 : cleanText.length > 11 ? 46 : 54;
  ctx.font = `italic 600 ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.fillText(cleanText, 256, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createOreoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#221815';
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;

  // Scalloped outer embossed dashes
  ctx.strokeStyle = '#3B2B25';
  ctx.lineWidth = 8;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 212, cy + Math.sin(a) * 212);
    ctx.lineTo(cx + Math.cos(a) * 238, cy + Math.sin(a) * 238);
    ctx.stroke();
  }

  // Concentric biscuit rings
  ctx.strokeStyle = '#3E2E28';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([12, 12]);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 166, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Floral clover notches around center
  ctx.fillStyle = '#382823';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 124, cy + Math.sin(a) * 124, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center Oreo-style oval emblem
  ctx.strokeStyle = '#47342D';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 92, 52, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#47342D';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OREO', cx, cy + 2);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createCookiesCreamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#EFE8DE';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 380; i++) {
    const x = seeded(i * 7) * 256;
    const y = seeded(i * 7 + 1) * 256;
    const r = 1.2 + seeded(i * 7 + 2) * 3.4;
    ctx.fillStyle = i % 2 === 0 ? '#231814' : '#402D25';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#EFE6DA');

  // Warm softbox panels
  const panelGeo = new THREE.PlaneGeometry(10, 10);
  const warmMat = new THREE.MeshBasicMaterial({ color: '#FFF6EA', side: THREE.DoubleSide });
  const coolMat = new THREE.MeshBasicMaterial({ color: '#F6F2EE', side: THREE.DoubleSide });
  const goldMat = new THREE.MeshBasicMaterial({ color: '#FFE4BA', side: THREE.DoubleSide });

  const topPanel = new THREE.Mesh(panelGeo, warmMat);
  topPanel.position.set(0, 8, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const leftPanel = new THREE.Mesh(panelGeo, goldMat);
  leftPanel.position.set(-7, 3, 4);
  leftPanel.lookAt(0, 0, 0);
  envScene.add(leftPanel);

  const rightPanel = new THREE.Mesh(panelGeo, coolMat);
  rightPanel.position.set(7, 2, -2);
  rightPanel.lookAt(0, 0, 0);
  envScene.add(rightPanel);

  const renderTarget = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  panelGeo.dispose();
  warmMat.dispose();
  coolMat.dispose();
  goldMat.dispose();
  return renderTarget.texture;
}

function buildPedestalStand(
  materialType: StandMaterial,
  textures: THREE.Texture[],
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): { group: THREE.Group; topSurfaceY: number } {
  const group = new THREE.Group();

  // Lathe profile for luxury turned cake stand
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.95, 0.0),
    new THREE.Vector2(0.95, 0.05),
    new THREE.Vector2(0.75, 0.11),
    new THREE.Vector2(0.32, 0.22),
    new THREE.Vector2(0.22, 0.36),
    new THREE.Vector2(0.26, 0.5),
    new THREE.Vector2(0.18, 0.64),
    new THREE.Vector2(0.28, 0.74),
    new THREE.Vector2(1.52, 0.8),
    new THREE.Vector2(1.62, 0.84),
    new THREE.Vector2(1.64, 0.91),
    new THREE.Vector2(1.55, 0.92),
    new THREE.Vector2(1.5, 0.88),
    new THREE.Vector2(0.0, 0.88),
  ];

  const latheGeo = new THREE.LatheGeometry(points, 64);
  geometries.push(latheGeo);

  let standMat: THREE.MeshStandardMaterial;
  if (materialType === 'marble') {
    const tex = createMarbleTexture();
    textures.push(tex);
    standMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.22,
      metalness: 0.04,
    });
  } else if (materialType === 'walnut') {
    const tex = createWalnutTexture();
    textures.push(tex);
    standMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.42,
      metalness: 0.05,
    });
  } else {
    standMat = new THREE.MeshStandardMaterial({
      color: '#CFA758',
      roughness: 0.24,
      metalness: 0.86,
    });
  }
  materials.push(standMat);

  const standMesh = new THREE.Mesh(latheGeo, standMat);
  standMesh.castShadow = true;
  standMesh.receiveShadow = true;
  group.add(standMesh);

  // Subtle parchment cake board doily under Tier 1
  const boardGeo = new THREE.CylinderGeometry(1.42, 1.42, 0.03, 64);
  const boardMat = new THREE.MeshStandardMaterial({
    color: '#F5EFE6',
    roughness: 0.6,
    metalness: 0.1,
  });
  geometries.push(boardGeo);
  materials.push(boardMat);
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.y = 0.895;
  board.receiveShadow = true;
  group.add(board);

  return { group, topSurfaceY: 0.91 };
}

function addDripCollar(
  parent: THREE.Group,
  radius: number,
  tierHeight: number,
  dripColor: string,
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
) {
  const dripMat = new THREE.MeshPhysicalMaterial({
    color: dripColor,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  materials.push(dripMat);

  // Top glaze disc
  const capGeo = new THREE.CylinderGeometry(radius + 0.015, radius + 0.015, 0.045, 64);
  geometries.push(capGeo);
  const cap = new THREE.Mesh(capGeo, dripMat);
  cap.position.y = tierHeight / 2 + 0.005;
  cap.castShadow = true;
  parent.add(cap);

  // Rounded edge torus
  const rimGeo = new THREE.TorusGeometry(radius, 0.028, 14, 64);
  geometries.push(rimGeo);
  const rim = new THREE.Mesh(rimGeo, dripMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = tierHeight / 2 - 0.005;
  parent.add(rim);

  // Organic hanging drips around circumference
  const dripCount = Math.max(16, Math.round(radius * 20));
  const dropGeo = new THREE.SphereGeometry(0.028, 12, 12);
  geometries.push(dropGeo);

  for (let i = 0; i < dripCount; i++) {
    const angle = (i / dripCount) * Math.PI * 2;
    const len = 0.12 + seeded(i * 11 + Math.round(radius * 10)) * (tierHeight * 0.56);
    const thickness = 0.022 + seeded(i * 17) * 0.014;

    const strandGeo = new THREE.CylinderGeometry(thickness * 0.9, thickness, len, 10);
    geometries.push(strandGeo);
    const strand = new THREE.Mesh(strandGeo, dripMat);
    const x = Math.cos(angle) * (radius + 0.006);
    const z = Math.sin(angle) * (radius + 0.006);
    strand.position.set(x, tierHeight / 2 - len / 2, z);
    parent.add(strand);

    const drop = new THREE.Mesh(dropGeo, dripMat);
    drop.scale.set(thickness / 0.024, 1.25, thickness / 0.024);
    drop.position.set(x, tierHeight / 2 - len, z);
    parent.add(drop);
  }
}

function addToppings(
  toppingGroup: THREE.Group,
  topRadius: number,
  style: Cake3DConfig['topping'],
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): FlameRef[] {
  const flames: FlameRef[] = [];

  if (style === 'berries') {
    const strawMat = new THREE.MeshPhysicalMaterial({
      color: '#B81D33',
      roughness: 0.3,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#3A6B35',
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    const blueMat = new THREE.MeshPhysicalMaterial({
      color: '#253159',
      roughness: 0.25,
      clearcoat: 0.6,
    });
    const raspMat = new THREE.MeshStandardMaterial({
      color: '#C92B4E',
      roughness: 0.55,
    });
    materials.push(strawMat, leafMat, blueMat, raspMat);

    // Sculpted strawberry profile
    const sbPts = [
      new THREE.Vector2(0, -0.09),
      new THREE.Vector2(0.04, -0.07),
      new THREE.Vector2(0.085, -0.01),
      new THREE.Vector2(0.09, 0.05),
      new THREE.Vector2(0.055, 0.085),
      new THREE.Vector2(0, 0.09),
    ];
    const sbGeo = new THREE.LatheGeometry(sbPts, 18);
    const blueGeo = new THREE.SphereGeometry(0.048, 16, 16);
    const leafGeo = new THREE.ConeGeometry(0.055, 0.018, 5);
    const mintGeo = new THREE.SphereGeometry(0.06, 10, 8);
    geometries.push(sbGeo, blueGeo, leafGeo, mintGeo);

    const berryCount = Math.max(5, Math.round(topRadius * 7));
    for (let i = 0; i < berryCount; i++) {
      const a = (i / berryCount) * Math.PI * 2 + 0.2;
      const dist = topRadius * (0.28 + seeded(i * 3) * 0.34);
      const sb = new THREE.Mesh(sbGeo, strawMat);
      sb.position.set(Math.cos(a) * dist, 0.075, Math.sin(a) * dist);
      sb.rotation.set(
        (seeded(i * 9) - 0.5) * 0.5,
        seeded(i * 13) * Math.PI,
        (seeded(i * 7) - 0.5) * 0.5
      );
      sb.castShadow = true;
      toppingGroup.add(sb);

      const calyx = new THREE.Mesh(leafGeo, leafMat);
      calyx.position.y = 0.09;
      sb.add(calyx);
    }

    // Center & outer blueberries
    for (let i = 0; i < berryCount + 3; i++) {
      const a = (i / (berryCount + 3)) * Math.PI * 2 + 0.55;
      const dist = topRadius * (0.14 + seeded(i * 17) * 0.52);
      const bb = new THREE.Mesh(blueGeo, blueMat);
      bb.scale.set(1, 0.85, 1);
      bb.position.set(Math.cos(a) * dist, 0.04, Math.sin(a) * dist);
      bb.castShadow = true;
      toppingGroup.add(bb);
    }

    // Mint leaves
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const mint = new THREE.Mesh(mintGeo, leafMat);
      mint.scale.set(1.3, 0.14, 0.65);
      mint.position.set(Math.cos(a) * (topRadius * 0.42), 0.06, Math.sin(a) * (topRadius * 0.42));
      mint.rotation.set(0.3, a, 0.2);
      toppingGroup.add(mint);
    }
  } else if (style === 'gold-truffles') {
    const truffleMat = new THREE.MeshStandardMaterial({
      color: '#2A1811',
      roughness: 0.55,
      metalness: 0.08,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#E6BD63',
      roughness: 0.18,
      metalness: 0.94,
    });
    const shardMat = new THREE.MeshPhysicalMaterial({
      color: '#1D100B',
      roughness: 0.18,
      clearcoat: 0.8,
    });
    materials.push(truffleMat, goldMat, shardMat);

    const truffleGeo = new THREE.SphereGeometry(0.095, 20, 20);
    const shardGeo = new THREE.BoxGeometry(0.18, 0.26, 0.016);
    const flakeGeo = new THREE.IcosahedronGeometry(0.032, 0);
    geometries.push(truffleGeo, shardGeo, flakeGeo);

    const count = 6;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const r = topRadius * (i === 0 ? 0.08 : 0.45);
      const t = new THREE.Mesh(truffleGeo, truffleMat);
      t.position.set(Math.cos(a) * r, 0.085, Math.sin(a) * r);
      t.castShadow = true;
      toppingGroup.add(t);

      // Gold leaf crown on truffle
      const gold = new THREE.Mesh(flakeGeo, goldMat);
      gold.scale.set(1.2, 0.3, 0.9);
      gold.position.set(0, 0.09, 0);
      t.add(gold);
    }

    // Editorial chocolate shards
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5;
      const shard = new THREE.Mesh(shardGeo, shardMat);
      shard.position.set(Math.cos(a) * (topRadius * 0.26), 0.14, Math.sin(a) * (topRadius * 0.26));
      shard.rotation.set(0.28, a + 0.5, (i % 2 === 0 ? 1 : -1) * 0.22);
      shard.castShadow = true;
      toppingGroup.add(shard);
    }

    // Scattered 24k gold flakes
    for (let i = 0; i < 10; i++) {
      const a = seeded(i * 19) * Math.PI * 2;
      const r = topRadius * (0.2 + seeded(i * 23) * 0.55);
      const flake = new THREE.Mesh(flakeGeo, goldMat);
      flake.scale.set(1.1, 0.15, 0.8);
      flake.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r);
      flake.rotation.y = seeded(i * 3) * Math.PI;
      toppingGroup.add(flake);
    }
  } else if (style === 'macarons') {
    const shellColors = ['#E6B8BE', '#B7C8A3', '#F5E5D5', '#D6999E', '#E3C38F'];
    const shellGeo = new THREE.SphereGeometry(0.095, 20, 14);
    const creamGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20);
    geometries.push(shellGeo, creamGeo);

    const creamMat = new THREE.MeshStandardMaterial({ color: '#FAF4EB', roughness: 0.4 });
    materials.push(creamMat);

    const count = 5;
    for (let i = 0; i < count; i++) {
      const mac = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: shellColors[i % shellColors.length],
        roughness: 0.36,
        metalness: 0.02,
      });
      materials.push(mat);

      const topShell = new THREE.Mesh(shellGeo, mat);
      topShell.scale.set(1, 0.42, 1);
      topShell.position.y = 0.025;
      topShell.castShadow = true;
      mac.add(topShell);

      const fill = new THREE.Mesh(creamGeo, creamMat);
      mac.add(fill);

      const botShell = new THREE.Mesh(shellGeo, mat);
      botShell.scale.set(1, 0.42, 1);
      botShell.position.y = -0.025;
      botShell.castShadow = true;
      mac.add(botShell);

      const a = (i / count) * Math.PI * 1.4 - 0.6;
      const dist = topRadius * 0.44;
      mac.position.set(Math.cos(a) * dist, 0.085, Math.sin(a) * dist);
      mac.rotation.set(0.55, -a + Math.PI / 2, 0.12);
      toppingGroup.add(mac);
    }
  } else if (style === 'candles') {
    const candleGeo = new THREE.CylinderGeometry(0.024, 0.028, 0.36, 16);
    const wickGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.035, 8);
    const flameGeo = new THREE.SphereGeometry(0.022, 12, 12);
    const holderGeo = new THREE.CylinderGeometry(0.036, 0.022, 0.035, 16);
    geometries.push(candleGeo, wickGeo, flameGeo, holderGeo);

    const brassMat = new THREE.MeshStandardMaterial({
      color: '#D4A853',
      roughness: 0.25,
      metalness: 0.85,
    });
    const wickMat = new THREE.MeshBasicMaterial({ color: '#1F1612' });
    const innerFlameMat = new THREE.MeshBasicMaterial({ color: '#FFF6B3' });
    const outerFlameMat = new THREE.MeshBasicMaterial({
      color: '#FF8A2B',
      transparent: true,
      opacity: 0.65,
    });
    materials.push(brassMat, wickMat, innerFlameMat, outerFlameMat);

    const candlePalette = ['#FAF2E4', '#E5A8A0', '#D4A853', '#FAF2E4', '#E5A8A0'];
    const candleCount = 5;
    for (let i = 0; i < candleCount; i++) {
      const a = (i / candleCount) * Math.PI * 2 + 0.3;
      const dist = i === 0 ? 0 : topRadius * 0.42;

      const cGroup = new THREE.Group();
      cGroup.position.set(Math.cos(a) * dist, 0.015, Math.sin(a) * dist);

      const holder = new THREE.Mesh(holderGeo, brassMat);
      cGroup.add(holder);

      const waxMat = new THREE.MeshStandardMaterial({
        color: candlePalette[i % candlePalette.length],
        roughness: 0.4,
      });
      materials.push(waxMat);

      const candle = new THREE.Mesh(candleGeo, waxMat);
      candle.position.y = 0.19;
      candle.castShadow = true;
      cGroup.add(candle);

      const wick = new THREE.Mesh(wickGeo, wickMat);
      wick.position.y = 0.385;
      cGroup.add(wick);

      const innerFlame = new THREE.Mesh(flameGeo, innerFlameMat);
      innerFlame.scale.set(0.6, 1.45, 0.6);
      innerFlame.position.y = 0.42;
      cGroup.add(innerFlame);

      const outerFlame = new THREE.Mesh(flameGeo, outerFlameMat);
      outerFlame.scale.set(1.0, 2.0, 1.0);
      outerFlame.position.y = 0.43;
      cGroup.add(outerFlame);

      flames.push({
        mesh: innerFlame,
        outerMesh: outerFlame,
        baseScaleY: 1.45,
        phase: i * 1.37,
      });

      toppingGroup.add(cGroup);
    }
  }

  return flames;
}

function buildPandaOreoCake(config: Cake3DConfig): BuiltCake {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const animatedParts: AnimatedPart[] = [];

  // 1. Flat Carrara Marble Serving Slab (matches photo)
  const marbleTex = createMarbleTexture();
  textures.push(marbleTex);
  const marbleMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    roughness: 0.2,
    metalness: 0.04,
  });
  materials.push(marbleMat);

  const slabPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.52, 0.0),
    new THREE.Vector2(1.58, 0.025),
    new THREE.Vector2(1.58, 0.095),
    new THREE.Vector2(1.53, 0.11),
    new THREE.Vector2(0.0, 0.11),
  ];
  const slabGeo = new THREE.LatheGeometry(slabPts, 64);
  geometries.push(slabGeo);
  const slab = new THREE.Mesh(slabGeo, marbleMat);
  slab.castShadow = true;
  slab.receiveShadow = true;
  root.add(slab);

  const baseTopY = 0.11;

  // 2. Internal Cookies & Cream Sponge Core (visible in Exploded Layer View)
  const cocoaSpongeTex = createSpongeTexture('#2F1D16');
  const creamFillTex = createCookiesCreamTexture();
  textures.push(cocoaSpongeTex, creamFillTex);

  const cocoaSpongeMat = new THREE.MeshStandardMaterial({
    map: cocoaSpongeTex,
    roughness: 0.88,
  });
  const creamFillMat = new THREE.MeshStandardMaterial({
    map: creamFillTex,
    roughness: 0.55,
  });
  materials.push(cocoaSpongeMat, creamFillMat);

  const botSpongeGeo = new THREE.CylinderGeometry(1.18, 1.18, 0.26, 48);
  const fillGeo = new THREE.CylinderGeometry(1.19, 1.19, 0.14, 48);
  const topSpongeGeo = new THREE.CylinderGeometry(1.14, 1.18, 0.26, 48);
  geometries.push(botSpongeGeo, fillGeo, topSpongeGeo);

  const botSponge = new THREE.Mesh(botSpongeGeo, cocoaSpongeMat);
  botSponge.position.y = baseTopY + 0.15;
  botSponge.castShadow = true;
  root.add(botSponge);
  animatedParts.push({ object: botSponge, baseY: botSponge.position.y, explodeOffsetY: 0.02 });

  const fillMesh = new THREE.Mesh(fillGeo, creamFillMat);
  fillMesh.position.y = baseTopY + 0.36;
  fillMesh.castShadow = true;
  root.add(fillMesh);
  animatedParts.push({ object: fillMesh, baseY: fillMesh.position.y, explodeOffsetY: 0.32 });

  const topSponge = new THREE.Mesh(topSpongeGeo, cocoaSpongeMat);
  topSponge.position.y = baseTopY + 0.56;
  topSponge.castShadow = true;
  root.add(topSponge);
  animatedParts.push({ object: topSponge, baseY: topSponge.position.y, explodeOffsetY: 0.62 });

  // 3. Outer Domed Frosting Shell + 3D Shaggy Noodle Buttercream Fur
  const shellGroup = new THREE.Group();
  shellGroup.position.y = 0;

  // Helper returning point + outward normal on the rounded cushion dome
  // u in [0, 1] from bottom rim (0) to dome apex (1)
  const getDomeSurface = (u: number, angle: number) => {
    const wallEnd = 0.36;
    let r = 1.3;
    let y = baseTopY;
    let nr = 1;
    let ny = 0;

    if (u <= wallEnd) {
      const t = u / wallEnd;
      r = 1.28 + Math.sin(t * Math.PI) * 0.04;
      y = baseTopY + t * 0.42;
      nr = 1.0;
      ny = 0.08;
    } else {
      const t = (u - wallEnd) / (1 - wallEnd); // 0..1 over rounded top dome
      const theta = t * (Math.PI / 2);
      r = 1.28 * Math.cos(theta);
      y = baseTopY + 0.42 + 0.52 * Math.sin(theta);
      nr = Math.cos(theta);
      ny = Math.sin(theta) * 1.35;
    }

    const pos = new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
    const normal = new THREE.Vector3(Math.cos(angle) * nr, ny, Math.sin(angle) * nr).normalize();
    return { pos, normal };
  };

  // Smooth inner dome core (prevents gaps between piped strands)
  const domePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    const { pos } = getDomeSurface(u, 0);
    domePts.push(new THREE.Vector2(Math.max(0.001, pos.x - 0.015), pos.y));
  }
  const coreDomeGeo = new THREE.LatheGeometry(domePts, 56);
  const whiteButtercreamMat = new THREE.MeshStandardMaterial({
    color: '#FAF6EF',
    roughness: 0.58,
    metalness: 0.02,
  });
  const chocoButtercreamMat = new THREE.MeshStandardMaterial({
    color: '#5C3421',
    roughness: 0.54,
    metalness: 0.02,
  });
  geometries.push(coreDomeGeo);
  materials.push(whiteButtercreamMat, chocoButtercreamMat);

  const coreDome = new THREE.Mesh(coreDomeGeo, whiteButtercreamMat);
  coreDome.castShadow = true;
  coreDome.receiveShadow = true;
  shellGroup.add(coreDome);

  // Lower chocolate base band
  const chocoBandGeo = new THREE.CylinderGeometry(1.29, 1.27, 0.25, 56);
  geometries.push(chocoBandGeo);
  const chocoBand = new THREE.Mesh(chocoBandGeo, chocoButtercreamMat);
  chocoBand.position.y = baseTopY + 0.125;
  shellGroup.add(chocoBand);

  // Build 3 squiggly 3D piped buttercream noodle strand variants
  const strandGeos: THREE.BufferGeometry[] = [];
  for (let v = 0; v < 3; v++) {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 12; s++) {
      const t = s / 12;
      const sx = Math.sin(t * Math.PI * 2.4 + v * 2.1) * 0.055;
      const sy = Math.cos(t * Math.PI * 3.1 + v * 1.4) * 0.048;
      const sz = t * 0.08 + Math.sin(t * Math.PI * 2) * 0.02;
      pts.push(new THREE.Vector3(sx, sy, sz));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.0145, 7, false);
    strandGeos.push(tubeGeo);
    geometries.push(tubeGeo);
  }

  // Sample dense fur points over chocolate collar (u: 0.02..0.24) & white fur (u: 0.25..0.99)
  const whiteTransforms: THREE.Matrix4[][] = [[], [], []];
  const chocoTransforms: THREE.Matrix4[][] = [[], [], []];
  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 0, 1);

  const totalRings = 16;
  let strandIdx = 0;
  for (let rIdx = 0; rIdx < totalRings; rIdx++) {
    const u = 0.03 + (rIdx / (totalRings - 1)) * 0.95;
    const isChoco = u < 0.245;
    const ringRadius = getDomeSurface(u, 0).pos.x;
    const countInRing = Math.max(8, Math.round(ringRadius * 34));

    for (let c = 0; c < countInRing; c++) {
      const jitterU = Math.min(0.99, Math.max(0.01, u + (seeded(strandIdx * 3) - 0.5) * 0.045));
      const angle =
        (c / countInRing) * Math.PI * 2 + (seeded(strandIdx * 5) - 0.5) * 0.12;
      const { pos, normal } = getDomeSurface(jitterU, angle);

      dummy.position.copy(pos).addScaledVector(normal, -0.006);
      const q = new THREE.Quaternion().setFromUnitVectors(upVec, normal);
      dummy.quaternion.copy(q);
      dummy.rotateZ(seeded(strandIdx * 11) * Math.PI * 2);
      const sc = 0.85 + seeded(strandIdx * 13) * 0.45;
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();

      const variant = strandIdx % 3;
      if (isChoco) {
        chocoTransforms[variant].push(dummy.matrix.clone());
      } else {
        whiteTransforms[variant].push(dummy.matrix.clone());
      }
      strandIdx++;
    }
  }

  for (let v = 0; v < 3; v++) {
    if (whiteTransforms[v].length > 0) {
      const inst = new THREE.InstancedMesh(
        strandGeos[v],
        whiteButtercreamMat,
        whiteTransforms[v].length
      );
      whiteTransforms[v].forEach((mat, i) => inst.setMatrixAt(i, mat));
      inst.castShadow = true;
      inst.receiveShadow = true;
      shellGroup.add(inst);
    }
    if (chocoTransforms[v].length > 0) {
      const inst = new THREE.InstancedMesh(
        strandGeos[v],
        chocoButtercreamMat,
        chocoTransforms[v].length
      );
      chocoTransforms[v].forEach((mat, i) => inst.setMatrixAt(i, mat));
      inst.castShadow = true;
      inst.receiveShadow = true;
      shellGroup.add(inst);
    }
  }

  root.add(shellGroup);
  animatedParts.push({ object: shellGroup, baseY: 0, explodeOffsetY: 0.94 });

  // 4. Oreo Cookie Ears & Expressive Panda Face (float together with top crown on explode)
  const featuresGroup = new THREE.Group();

  const oreoTex = createOreoTexture();
  textures.push(oreoTex);
  const oreoFaceMat = new THREE.MeshStandardMaterial({
    map: oreoTex,
    bumpMap: oreoTex,
    bumpScale: 0.018,
    roughness: 0.72,
    metalness: 0.02,
  });
  const oreoEdgeMat = new THREE.MeshStandardMaterial({
    color: '#1E1512',
    roughness: 0.82,
  });
  const oreoCreamMat = new THREE.MeshStandardMaterial({
    color: '#F5EFE6',
    roughness: 0.42,
  });
  materials.push(oreoFaceMat, oreoEdgeMat, oreoCreamMat);

  const waferGeo = new THREE.CylinderGeometry(0.285, 0.285, 0.036, 40);
  const cremeGeo = new THREE.CylinderGeometry(0.272, 0.272, 0.042, 40);
  geometries.push(waferGeo, cremeGeo);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();

    const frontWafer = new THREE.Mesh(waferGeo, [oreoEdgeMat, oreoFaceMat, oreoFaceMat]);
    frontWafer.rotation.x = Math.PI / 2;
    frontWafer.position.z = 0.038;
    frontWafer.castShadow = true;
    ear.add(frontWafer);

    const creme = new THREE.Mesh(cremeGeo, oreoCreamMat);
    creme.rotation.x = Math.PI / 2;
    ear.add(creme);

    const backWafer = new THREE.Mesh(waferGeo, [oreoEdgeMat, oreoFaceMat, oreoFaceMat]);
    backWafer.rotation.x = Math.PI / 2;
    backWafer.position.z = -0.038;
    backWafer.castShadow = true;
    ear.add(backWafer);

    ear.position.set(side * 0.62, baseTopY + 0.95, -0.14);
    ear.rotation.set(-0.14, side * 0.16, -side * 0.25);
    featuresGroup.add(ear);
  });

  // Dark Fondant Face Materials
  const darkFondantMat = new THREE.MeshPhysicalMaterial({
    color: '#181210',
    roughness: 0.3,
    clearcoat: 0.35,
  });
  const whiteFondantMat = new THREE.MeshPhysicalMaterial({
    color: '#FCF9F5',
    roughness: 0.25,
    clearcoat: 0.4,
  });
  materials.push(darkFondantMat, whiteFondantMat);

  // Panda Eyes on Front-Upper Dome
  const eyePatchGeo = new THREE.SphereGeometry(0.145, 24, 18);
  const scleraGeo = new THREE.SphereGeometry(0.068, 20, 16);
  const pupilGeo = new THREE.SphereGeometry(0.032, 16, 14);
  geometries.push(eyePatchGeo, scleraGeo, pupilGeo);

  [-1, 1].forEach((side) => {
    const angle = Math.PI / 2 - side * 0.36;
    const { pos, normal } = getDomeSurface(0.75, angle);

    const eyeGroup = new THREE.Group();
    eyeGroup.position.copy(pos).addScaledVector(normal, 0.045);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    eyeGroup.quaternion.copy(q);

    const patch = new THREE.Mesh(eyePatchGeo, darkFondantMat);
    patch.scale.set(0.95, 1.24, 0.36);
    patch.rotation.z = side * 0.22;
    patch.castShadow = true;
    eyeGroup.add(patch);

    const sclera = new THREE.Mesh(scleraGeo, whiteFondantMat);
    sclera.scale.set(1.0, 1.0, 0.42);
    sclera.position.set(-side * 0.015, 0.045, 0.045);
    eyeGroup.add(sclera);

    const pupil = new THREE.Mesh(pupilGeo, darkFondantMat);
    pupil.scale.set(1.0, 1.0, 0.5);
    pupil.position.set(-side * 0.015, 0.058, 0.066);
    eyeGroup.add(pupil);

    featuresGroup.add(eyeGroup);
  });

  // Rounded Triangular Panda Nose
  const noseShape = new THREE.Shape();
  noseShape.moveTo(0, -0.095);
  noseShape.quadraticCurveTo(0.125, 0.03, 0.095, 0.085);
  noseShape.quadraticCurveTo(0, 0.115, -0.095, 0.085);
  noseShape.quadraticCurveTo(-0.125, 0.03, 0, -0.095);

  const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.022,
    bevelSegments: 4,
  });
  noseGeo.center();
  geometries.push(noseGeo);

  const noseSurf = getDomeSurface(0.58, Math.PI / 2);
  const noseMesh = new THREE.Mesh(noseGeo, darkFondantMat);
  noseMesh.position.copy(noseSurf.pos).addScaledVector(noseSurf.normal, 0.055);
  noseMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), noseSurf.normal);
  noseMesh.castShadow = true;
  featuresGroup.add(noseMesh);

  // Piped Chocolate ":3" Panda Smile
  const smileCurvePts = [
    new THREE.Vector3(-0.185, 0.02, 0.0),
    new THREE.Vector3(-0.11, -0.06, 0.022),
    new THREE.Vector3(-0.02, -0.015, 0.03),
    new THREE.Vector3(0.0, 0.025, 0.03),
    new THREE.Vector3(0.02, -0.015, 0.03),
    new THREE.Vector3(0.11, -0.06, 0.022),
    new THREE.Vector3(0.185, 0.02, 0.0),
  ];
  const smileCurve = new THREE.CatmullRomCurve3(smileCurvePts);
  const smileGeo = new THREE.TubeGeometry(smileCurve, 32, 0.021, 10, false);
  geometries.push(smileGeo);

  const smileSurf = getDomeSurface(0.47, Math.PI / 2);
  const smileMesh = new THREE.Mesh(smileGeo, darkFondantMat);
  smileMesh.position.copy(smileSurf.pos).addScaledVector(smileSurf.normal, 0.045);
  smileMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), smileSurf.normal);
  smileMesh.castShadow = true;
  featuresGroup.add(smileMesh);

  // Vertical philtrum stem connecting nose to smile
  const stemGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.09, 10);
  geometries.push(stemGeo);
  const stemSurf = getDomeSurface(0.52, Math.PI / 2);
  const stemMesh = new THREE.Mesh(stemGeo, darkFondantMat);
  stemMesh.position.copy(stemSurf.pos).addScaledVector(stemSurf.normal, 0.058);
  stemMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0.5).normalize());
  featuresGroup.add(stemMesh);

  // Optional personalized chocolate plaque resting on marble slab front
  if (config.plaqueText.trim().length > 0 && config.plaqueText !== 'Oreo Panda') {
    const plaqueTex = createPlaqueTexture(config.plaqueText, true);
    textures.push(plaqueTex);
    const plaqueGeo = new THREE.BoxGeometry(0.68, 0.28, 0.028);
    const plaqueFaceMat = new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.3 });
    geometries.push(plaqueGeo);
    materials.push(plaqueFaceMat);
    const plaque = new THREE.Mesh(plaqueGeo, [
      darkFondantMat,
      darkFondantMat,
      darkFondantMat,
      darkFondantMat,
      plaqueFaceMat,
      darkFondantMat,
    ]);
    plaque.position.set(0.68, baseTopY + 0.13, 1.24);
    plaque.rotation.set(-0.32, 0.45, 0);
    plaque.castShadow = true;
    root.add(plaque);
  }

  root.add(featuresGroup);
  animatedParts.push({ object: featuresGroup, baseY: 0, explodeOffsetY: 1.28 });

  root.position.y = -0.62;

  return {
    root,
    animatedParts,
    flames: [],
    flameLight: null,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function buildCake(config: Cake3DConfig): BuiltCake {
  if (config.specialtyModel === 'panda-oreo') {
    return buildPandaOreoCake(config);
  }
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const animatedParts: AnimatedPart[] = [];

  const flavor = CAKE_FLAVORS[config.flavor];

  // 1. Pedestal Stand
  const { group: standGroup, topSurfaceY } = buildPedestalStand(
    config.stand,
    textures,
    geometries,
    materials
  );
  root.add(standGroup);

  // Shared flavor textures & materials
  const spongeTex = createSpongeTexture(flavor.spongeColor);
  textures.push(spongeTex);
  const spongeMat = new THREE.MeshStandardMaterial({
    map: spongeTex,
    roughness: 0.86,
    metalness: 0.0,
  });
  const fillingMat = new THREE.MeshPhysicalMaterial({
    color: flavor.fillingColor,
    roughness: 0.25,
    clearcoat: 0.55,
  });

  let frostingMat: THREE.MeshStandardMaterial;
  if (config.finish === 'ombre-blush') {
    const ombreTex = createOmbreTexture(flavor.frostingColor, '#DF949A');
    textures.push(ombreTex);
    frostingMat = new THREE.MeshStandardMaterial({
      map: ombreTex,
      roughness: 0.52,
      metalness: 0.02,
    });
  } else {
    frostingMat = new THREE.MeshStandardMaterial({
      color: flavor.frostingColor,
      roughness: 0.5,
      metalness: 0.02,
    });
  }
  materials.push(spongeMat, fillingMat, frostingMat);

  // Tier specifications
  const tierRadii =
    config.tiers === 1 ? [1.26] : config.tiers === 2 ? [1.28, 0.88] : [1.32, 0.94, 0.62];
  const tierHeights =
    config.tiers === 1 ? [0.88] : config.tiers === 2 ? [0.76, 0.66] : [0.7, 0.62, 0.54];

  let currentY = topSurfaceY;
  let topTierCenterY = topSurfaceY;
  let topTierHeight = tierHeights[0];
  let topTierRadius = tierRadii[0];

  tierRadii.forEach((radius, idx) => {
    const height = tierHeights[idx];
    const centerY = currentY + height / 2;
    const baseExplode = idx * 0.58;

    // Internal Cake Core (bottom sponge + filling + top sponge)
    const spongeHeight = height * 0.36;
    const fillingHeight = height * 0.14;

    const botSpongeGeo = new THREE.CylinderGeometry(
      radius - 0.04,
      radius - 0.04,
      spongeHeight,
      48
    );
    const fillGeo = new THREE.CylinderGeometry(
      radius - 0.025,
      radius - 0.025,
      fillingHeight,
      48
    );
    const topSpongeGeo = new THREE.CylinderGeometry(
      radius - 0.04,
      radius - 0.04,
      spongeHeight,
      48
    );
    geometries.push(botSpongeGeo, fillGeo, topSpongeGeo);

    const botSponge = new THREE.Mesh(botSpongeGeo, spongeMat);
    botSponge.position.y = centerY - spongeHeight * 0.68;
    botSponge.castShadow = true;
    botSponge.receiveShadow = true;
    root.add(botSponge);
    animatedParts.push({
      object: botSponge,
      baseY: botSponge.position.y,
      explodeOffsetY: baseExplode,
    });

    const fillingMesh = new THREE.Mesh(fillGeo, fillingMat);
    fillingMesh.position.y = centerY;
    fillingMesh.castShadow = true;
    root.add(fillingMesh);
    animatedParts.push({
      object: fillingMesh,
      baseY: fillingMesh.position.y,
      explodeOffsetY: baseExplode + 0.18,
    });

    const topSponge = new THREE.Mesh(topSpongeGeo, spongeMat);
    topSponge.position.y = centerY + spongeHeight * 0.68;
    topSponge.castShadow = true;
    topSponge.receiveShadow = true;
    root.add(topSponge);
    animatedParts.push({
      object: topSponge,
      baseY: topSponge.position.y,
      explodeOffsetY: baseExplode + 0.36,
    });

    // Outer Frosting Shell Group
    const shellGroup = new THREE.Group();
    shellGroup.position.y = centerY;

    if (config.finish === 'naked-rustic') {
      // Top buttercream cap + delicate scraped side glaze + piped layer ring
      const topCapGeo = new THREE.CylinderGeometry(radius, radius, 0.07, 48);
      const midCreamGeo = new THREE.TorusGeometry(radius - 0.02, 0.032, 12, 48);
      const sheerBandGeo = new THREE.CylinderGeometry(
        radius - 0.015,
        radius - 0.015,
        height * 0.9,
        48,
        1,
        true
      );
      const sheerMat = new THREE.MeshStandardMaterial({
        color: flavor.frostingColor,
        roughness: 0.6,
        transparent: true,
        opacity: 0.32,
        side: THREE.DoubleSide,
      });
      geometries.push(topCapGeo, midCreamGeo, sheerBandGeo);
      materials.push(sheerMat);

      const topCap = new THREE.Mesh(topCapGeo, frostingMat);
      topCap.position.y = height / 2 - 0.035;
      topCap.castShadow = true;
      shellGroup.add(topCap);

      const midCream = new THREE.Mesh(midCreamGeo, frostingMat);
      midCream.rotation.x = Math.PI / 2;
      shellGroup.add(midCream);

      const sheerBand = new THREE.Mesh(sheerBandGeo, sheerMat);
      shellGroup.add(sheerBand);
    } else {
      // Full sculpted buttercream coat with chamfered top
      const coatGeo = new THREE.CylinderGeometry(radius, radius + 0.01, height, 64);
      const topBevelGeo = new THREE.TorusGeometry(radius - 0.03, 0.03, 14, 64);
      geometries.push(coatGeo, topBevelGeo);

      const coat = new THREE.Mesh(coatGeo, frostingMat);
      coat.castShadow = true;
      coat.receiveShadow = true;
      shellGroup.add(coat);

      const bevel = new THREE.Mesh(topBevelGeo, frostingMat);
      bevel.rotation.x = Math.PI / 2;
      bevel.position.y = height / 2 - 0.025;
      shellGroup.add(bevel);
    }

    // Piped buttercream pearls around bottom of each tier
    const pearlCount = Math.round(radius * 26);
    const pearlGeo = new THREE.SphereGeometry(0.036, 12, 12);
    geometries.push(pearlGeo);
    for (let p = 0; p < pearlCount; p++) {
      const a = (p / pearlCount) * Math.PI * 2;
      const pearl = new THREE.Mesh(pearlGeo, frostingMat);
      pearl.scale.set(1.15, 0.85, 1.15);
      pearl.position.set(
        Math.cos(a) * (radius + 0.012),
        -height / 2 + 0.025,
        Math.sin(a) * (radius + 0.012)
      );
      shellGroup.add(pearl);
    }

    // Artisan Drip if selected
    if (config.finish === 'mirror-drip') {
      addDripCollar(shellGroup, radius, height, flavor.dripColor, geometries, materials);
    }

    root.add(shellGroup);
    animatedParts.push({
      object: shellGroup,
      baseY: shellGroup.position.y,
      explodeOffsetY: baseExplode + 0.48,
    });

    topTierCenterY = centerY;
    topTierHeight = height;
    topTierRadius = radius;
    currentY += height;
  });

  // Toppings on highest tier
  const toppingGroup = new THREE.Group();
  toppingGroup.position.y = topTierCenterY + topTierHeight / 2;
  const flames = addToppings(
    toppingGroup,
    topTierRadius,
    config.topping,
    geometries,
    materials
  );
  root.add(toppingGroup);
  animatedParts.push({
    object: toppingGroup,
    baseY: toppingGroup.position.y,
    explodeOffsetY: (config.tiers - 1) * 0.58 + 0.82,
  });

  // Warm candle point light if candles active
  let flameLight: THREE.PointLight | null = null;
  if (config.topping === 'candles') {
    flameLight = new THREE.PointLight('#FFB35C', 1.8, 4.5, 2);
    flameLight.position.set(0, toppingGroup.position.y + 0.55, 0);
    root.add(flameLight);
    animatedParts.push({
      object: flameLight,
      baseY: flameLight.position.y,
      explodeOffsetY: (config.tiers - 1) * 0.58 + 0.82,
    });
  }

  // Personalized Chocolate Plaque leaning at the front of Tier 1
  if (config.plaqueText.trim().length > 0) {
    const isDarkPlaque = config.flavor !== 'valrhona-dark';
    const plaqueTex = createPlaqueTexture(config.plaqueText, isDarkPlaque);
    textures.push(plaqueTex);

    const plaqueGeo = new THREE.BoxGeometry(0.76, 0.34, 0.032);
    const plaqueSideMat = new THREE.MeshStandardMaterial({
      color: isDarkPlaque ? '#261712' : '#FAF3E7',
      roughness: 0.35,
    });
    const plaqueFaceMat = new THREE.MeshStandardMaterial({
      map: plaqueTex,
      roughness: 0.28,
      metalness: 0.05,
    });
    geometries.push(plaqueGeo);
    materials.push(plaqueSideMat, plaqueFaceMat);

    const plaqueMesh = new THREE.Mesh(plaqueGeo, [
      plaqueSideMat,
      plaqueSideMat,
      plaqueSideMat,
      plaqueSideMat,
      plaqueFaceMat,
      plaqueSideMat,
    ]);
    plaqueMesh.position.set(0, topSurfaceY + 0.21, tierRadii[0] + 0.08);
    plaqueMesh.rotation.x = -0.22;
    plaqueMesh.castShadow = true;
    root.add(plaqueMesh);
    animatedParts.push({
      object: plaqueMesh,
      baseY: plaqueMesh.position.y,
      explodeOffsetY: 0.14,
    });
  }

  // Center entire sculpture vertically nicely around y = 0
  root.position.y = -1.25;

  return {
    root,
    animatedParts,
    flames,
    flameLight,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
