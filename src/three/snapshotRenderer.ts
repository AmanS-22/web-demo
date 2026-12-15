import * as THREE from 'three';
import { buildCake, createStudioEnvironment } from './cakeBuilder';
import type { Cake3DConfig, Product } from '../types/store';

const snapshotCache = new Map<string, string>();

function configKey(cfg: Cake3DConfig): string {
  return `${cfg.flavor}-${cfg.tiers}-${cfg.finish}-${cfg.topping}-${cfg.stand}-${cfg.plaqueText}`;
}

export function renderCatalogSnapshots(products: Product[]): Record<string, string> {
  const result: Record<string, string> = {};
  const pending: Product[] = [];

  for (const p of products) {
    const key = configKey(p.default3DConfig);
    const cached = snapshotCache.get(key);
    if (cached) {
      result[p.id] = cached;
    } else {
      pending.push(p);
    }
  }

  if (pending.length === 0) return result;

  const size = 560;
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(size, size);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const envTex = createStudioEnvironment(renderer);
  const scene = new THREE.Scene();
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);

  // Studio Lights
  const ambient = new THREE.AmbientLight('#FFF7EE', 0.65);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight('#FFF3E2', 2.0);
  keyLight.position.set(4.5, 6.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0006;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#F5E6D8', 0.9);
  rimLight.position.set(-5, 4, -4);
  scene.add(rimLight);

  // Subtle shadow floor
  const floorGeo = new THREE.CircleGeometry(4.5, 48);
  const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.26;
  floor.receiveShadow = true;
  scene.add(floor);

  pending.forEach((product, idx) => {
    const cfg = product.default3DConfig;
    const built = buildCake(cfg);

    // Slight variety in camera angle per product so cards feel editorial
    const yaw = -0.35 + (idx % 3) * 0.28;
    built.root.rotation.y = yaw;
    scene.add(built.root);

    const dist = cfg.tiers === 3 ? 6.1 : cfg.tiers === 2 ? 5.3 : 4.7;
    const lookY = cfg.tiers === 3 ? 0.3 : cfg.tiers === 2 ? 0.05 : -0.15;
    camera.position.set(0, 1.85 + (cfg.tiers - 1) * 0.35, dist);
    camera.lookAt(0, lookY, 0);

    renderer.render(scene, camera);
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const key = configKey(cfg);
    snapshotCache.set(key, dataUrl);
    result[product.id] = dataUrl;

    scene.remove(built.root);
    built.dispose();
  });

  floorGeo.dispose();
  floorMat.dispose();
  envTex.dispose();
  renderer.dispose();

  return result;
}
