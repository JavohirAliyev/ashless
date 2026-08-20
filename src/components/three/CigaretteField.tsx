"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const MAX = 1800;

/** Phyllotaxis disc so any count reads as a dense, even field. */
function layout(n: number) {
  const out: { p: THREE.Vector3; r: THREE.Euler; s: number }[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const a = i * golden;
    const rad = 0.16 * Math.sqrt(i);
    out.push({
      p: new THREE.Vector3(Math.cos(a) * rad, ((i % 11) - 5) * 0.09, Math.sin(a) * rad),
      r: new THREE.Euler(Math.sin(i) * 0.6, a, Math.cos(i * 1.7) * 0.6),
      s: 0.9 + ((i * 37) % 20) / 100,
    });
  }
  return out;
}

function Field({ count }: { count: number }) {
  const n = Math.max(1, Math.min(MAX, Math.floor(count)));
  const body = useRef<THREE.InstancedMesh>(null);
  const filter = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const slots = useMemo(() => layout(MAX), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const shown = useRef(0);

  useLayoutEffect(() => {
    if (body.current) body.current.count = 0;
    if (filter.current) filter.current.count = 0;
    shown.current = 0;
  }, [n]);

  useFrame((s, d) => {
    shown.current = Math.min(n, shown.current + Math.max(3, n * d * 0.9));
    const visible = Math.floor(shown.current);
    if (!body.current || !filter.current) return;

    for (let i = 0; i < visible; i++) {
      const sl = slots[i];
      const t = s.clock.elapsedTime;
      dummy.position.set(sl.p.x, sl.p.y + Math.sin(t * 0.6 + i * 0.4) * 0.06, sl.p.z);
      dummy.rotation.set(sl.r.x, sl.r.y + t * 0.05, sl.r.z);
      dummy.scale.setScalar(sl.s);
      dummy.updateMatrix();
      body.current.setMatrixAt(i, dummy.matrix);
      dummy.translateY(0.17 * sl.s);
      dummy.updateMatrix();
      filter.current.setMatrixAt(i, dummy.matrix);
    }
    body.current.count = visible;
    filter.current.count = visible;
    body.current.instanceMatrix.needsUpdate = true;
    filter.current.instanceMatrix.needsUpdate = true;

    if (group.current) group.current.rotation.y += d * 0.12;
  });

  return (
    <group ref={group} rotation={[0.3, 0, 0]} position={[0, -0.3, 0]}>
      <instancedMesh ref={body} args={[undefined, undefined, MAX]} frustumCulled={false}>
        <cylinderGeometry args={[0.028, 0.028, 0.26, 6]} />
        <meshStandardMaterial color="#e9edf4" roughness={0.75} metalness={0.02} />
      </instancedMesh>
      <instancedMesh ref={filter} args={[undefined, undefined, MAX]} frustumCulled={false}>
        <cylinderGeometry args={[0.029, 0.029, 0.1, 6]} />
        <meshStandardMaterial color="#c98a3f" roughness={0.9} />
      </instancedMesh>
    </group>
  );
}

export default function CigaretteField({ count, className = "" }: { count: number; className?: string }) {
  return (
    <div className={className}>
      <Canvas dpr={[1, 1.6]} camera={{ position: [0, 2.6, 9.2], fov: 42 }}>
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 6, 4]} intensity={1.6} color="#bfe9ff" />
        <directionalLight position={[-4, -2, -3]} intensity={0.6} color="#3ee6b0" />
        <Field count={count} />
      </Canvas>
    </div>
  );
}
