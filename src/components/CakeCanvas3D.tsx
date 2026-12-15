import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { buildCake, createStudioEnvironment, type BuiltCake } from '../three/cakeBuilder';
import type { Cake3DConfig } from '../types/store';

interface CakeCanvas3DProps {
  config: Cake3DConfig;
  className?: string;
  interactive?: boolean;
  cameraDistanceOffset?: number;
  resetSignal?: number;
}

export const CakeCanvas3D: React.FC<CakeCanvas3DProps> = ({
  config,
  className = '',
  interactive = true,
  cameraDistanceOffset = 0,
  resetSignal = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cakeRef = useRef<BuiltCake | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const explodeTargetRef = useRef<number>(config.exploded ? 1 : 0);
  const explodeCurrentRef = useRef<number>(config.exploded ? 1 : 0);
  const autoRotateRef = useRef<boolean>(config.autoRotate);

  // Sync live reactive flags without rebuilding WebGL context
  useEffect(() => {
    explodeTargetRef.current = config.exploded ? 1 : 0;
    autoRotateRef.current = config.autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = config.autoRotate;
    }
  }, [config.exploded, config.autoRotate]);

  // Reset camera angle on demand
  useEffect(() => {
    if (!resetSignal || !cameraRef.current || !controlsRef.current) return;
    const dist = (config.tiers === 3 ? 6.2 : config.tiers === 2 ? 5.4 : 4.8) + cameraDistanceOffset;
    cameraRef.current.position.set(0.7, 1.9, dist);
    controlsRef.current.target.set(0, config.tiers === 3 ? 0.25 : 0.0, 0);
    controlsRef.current.update();
  }, [resetSignal, config.tiers, cameraDistanceOffset]);

  // Initialize WebGL Scene once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const envTexture = createStudioEnvironment(renderer);
    const scene = new THREE.Scene();
    scene.environment = envTexture;
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    const initialDist = 5.4 + cameraDistanceOffset;
    camera.position.set(0.6, 1.85, initialDist);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = interactive;
    controls.enableRotate = interactive;
    controls.minDistance = 3.2;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 + 0.08;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.15;
    controls.target.set(0, 0.05, 0);
    controls.update();
    controlsRef.current = controls;

    // Studio Lighting
    const ambient = new THREE.AmbientLight('#FFF7EE', 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#FFF3E0', 2.05);
    keyLight.position.set(4.8, 7.0, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#FCE8DC', 0.85);
    fillLight.position.set(-5.0, 3.0, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight('#FFF0D4', 1.1);
    rimLight.position.set(-2.5, 5.5, -5.5);
    scene.add(rimLight);

    // Shadow-catching studio plinth shadow
    const shadowGeo = new THREE.CircleGeometry(4.5, 48);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.14 });
    const shadowFloor = new THREE.Mesh(shadowGeo, shadowMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -1.26;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Subtle golden floating sugar dust sparkles
    const particleCount = 28;
    const pPositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const a = (i / particleCount) * Math.PI * 2;
      const r = 1.7 + (i % 5) * 0.28;
      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = -0.7 + ((i * 0.37) % 2.4);
      pPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: '#D4A853',
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth exploded layer transition
      explodeCurrentRef.current += (explodeTargetRef.current - explodeCurrentRef.current) * 0.085;
      const t = explodeCurrentRef.current;

      const built = cakeRef.current;
      if (built) {
        for (const part of built.animatedParts) {
          part.object.position.y = part.baseY + part.explodeOffsetY * t;
        }
        // Flicker candle flames
        if (built.flames.length > 0) {
          for (const f of built.flames) {
            const flicker =
              1 +
              Math.sin(elapsed * 12 + f.phase) * 0.14 +
              Math.cos(elapsed * 19 + f.phase * 1.7) * 0.08;
            f.mesh.scale.y = f.baseScaleY * flicker;
            f.outerMesh.scale.y = 2.0 * flicker;
            f.outerMesh.rotation.z = Math.sin(elapsed * 7 + f.phase) * 0.09;
          }
          if (built.flameLight) {
            built.flameLight.intensity = 1.7 + Math.sin(elapsed * 14) * 0.25;
          }
        }
      }

      particles.rotation.y = elapsed * 0.06;
      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      if (cakeRef.current) {
        scene.remove(cakeRef.current.root);
        cakeRef.current.dispose();
        cakeRef.current = null;
      }
      shadowGeo.dispose();
      shadowMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactive, cameraDistanceOffset]);

  const { flavor, tiers, finish, topping, stand, plaqueText } = config;

  // Rebuild cake mesh when design config changes
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (cakeRef.current) {
      scene.remove(cakeRef.current.root);
      cakeRef.current.dispose();
    }

    const built = buildCake({
      flavor,
      tiers,
      finish,
      topping,
      stand,
      plaqueText,
      exploded: explodeTargetRef.current === 1,
      autoRotate: autoRotateRef.current,
    });
    // Apply current explode value immediately so toggling other options keeps exploded state seamless
    const t = explodeCurrentRef.current;
    for (const part of built.animatedParts) {
      part.object.position.y = part.baseY + part.explodeOffsetY * t;
    }

    scene.add(built.root);
    cakeRef.current = built;
  }, [flavor, tiers, finish, topping, stand, plaqueText]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none ${
        interactive ? 'cursor-grab active:cursor-grabbing' : ''
      } ${className}`}
    />
  );
};
