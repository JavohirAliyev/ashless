"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import MorphParticles from "./MorphParticles";

/** Slow-drifting ash motes in the far field. */
function Motes({ count = 260 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useRef<THREE.BufferGeometry>(null);

  useEffect(() => {
    if (!geo.current) return;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = -2 - Math.random() * 8;
    }
    geo.current.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  }, [count]);

  useFrame((s, d) => {
    if (!ref.current) return;
    const p = ref.current.geometry.getAttribute("position") as THREE.BufferAttribute | undefined;
    if (!p) return;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) + d * (0.06 + (i % 7) * 0.012);
      if (y > 5) y = -5;
      p.setY(i, y);
    }
    p.needsUpdate = true;
    ref.current.rotation.y = s.clock.elapsedTime * 0.01;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry ref={geo} />
      <pointsMaterial size={0.045} color="#7e8ba0" transparent opacity={0.5} depthWrite={false} />
    </points>
  );
}

function Rig({ disperse }: { disperse: number }) {
  useFrame((s, d) => {
    const z = 5.2 + disperse * 2.4;
    s.camera.position.z = THREE.MathUtils.damp(s.camera.position.z, z, 3, d);
    s.camera.position.x = THREE.MathUtils.damp(s.camera.position.x, s.pointer.x * 0.35, 3, d);
    s.camera.position.y = THREE.MathUtils.damp(s.camera.position.y, s.pointer.y * 0.22, 3, d);
    s.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroCanvas() {
  const [morph, setMorph] = useState(0);
  const [disperse, setDisperse] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMorph(1), 1200);
    const r = setTimeout(() => setReady(true), 60);
    return () => { clearTimeout(t); clearTimeout(r); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const p = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
      setDisperse(p * 1.4);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0"
      style={{ opacity: ready ? 1 : 0, transition: "opacity 1s" }}
      aria-hidden
    >
      <Canvas
        dpr={[1, 1.8]}
        gl={{ antialias: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 5.2], fov: 48 }}
      >
        <color attach="background" args={["#05070a"]} />
        <fog attach="fog" args={["#05070a", 7, 16]} />
        <Motes />
        <MorphParticles morph={morph} disperse={disperse} count={16000} />
        <Rig disperse={disperse} />
      </Canvas>
    </div>
  );
}
