"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { MILESTONES } from "@/lib/health";
import { seeds } from "@/lib/shapes";

const COUNT = MILESTONES.length;

/** A gently winding path that the camera flies along as you scroll. */
function useCurve() {
  return useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < COUNT + 2; i++) {
      const t = i / (COUNT + 1);
      pts.push(
        new THREE.Vector3(
          Math.sin(t * Math.PI * 2.4) * 3.4,
          Math.sin(t * Math.PI * 3.1) * 1.5,
          -t * 78,
        ),
      );
    }
    return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.4);
  }, []);
}

function Node({ pos, reached, active }: { pos: THREE.Vector3; reached: boolean; active: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const color = reached ? "#3ee6b0" : "#3a4657";

  useFrame((s, d) => {
    if (ref.current) ref.current.rotation.y += d * 0.5;
    if (core.current) {
      const target = active ? 1.25 : 0.9;
      core.current.scale.setScalar(
        THREE.MathUtils.damp(core.current.scale.x, target, 4, d) *
          (1 + Math.sin(s.clock.elapsedTime * 2 + pos.z) * 0.04),
      );
    }
  });

  return (
    <group position={pos} ref={ref}>
      <mesh ref={core}>
        <icosahedronGeometry args={[0.42, 2]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={reached ? 0.95 : 0.45} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.17, 16, 16]} />
        <meshBasicMaterial color={reached ? "#eafff7" : "#6c7b8f"} />
      </mesh>
      <mesh scale={reached ? 1 : 0.7}>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={reached ? 0.16 : 0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.75, 0.79, 48]} />
        <meshBasicMaterial color={color} transparent opacity={reached ? 0.5 : 0.18} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Dust() {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 1800;
    const pos = new Float32Array(n * 3);
    const r = seeds(n * 3, 17);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (r[i * 3] - 0.5) * 26;
      pos[i * 3 + 1] = (r[i * 3 + 1] - 0.5) * 16;
      pos[i * 3 + 2] = -r[i * 3 + 2] * 88;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -40), 90);
    return g;
  }, []);
  const ref = useRef<THREE.Points>(null);
  useFrame((s) => { if (ref.current) ref.current.rotation.z = s.clock.elapsedTime * 0.008; });
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial size={0.06} color="#5f7188" transparent opacity={0.65} depthWrite={false} />
    </points>
  );
}

function Path({ progress, reachedIds, activeIndex }: {
  progress: number; reachedIds: Set<string>; activeIndex: number;
}) {
  const curve = useCurve();
  const nodePts = useMemo(
    () => MILESTONES.map((_, i) => curve.getPointAt((i + 1) / (COUNT + 1))),
    [curve],
  );
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 500, 0.022, 6, false), [curve]);
  const look = useRef(new THREE.Vector3(0, 0, -6));

  // Camera and look-target share an x/y offset, which slides the path over to the right
  // of frame and leaves the left third clear for the milestone copy.
  const OFF_X = -2.6;
  const OFF_Y = 0.7;

  useFrame((s, d) => {
    const t = THREE.MathUtils.clamp(progress, 0, 0.999);
    const p = curve.getPointAt(t);
    const ahead = curve.getPointAt(Math.min(0.999, t + 0.05));
    s.camera.position.x = THREE.MathUtils.damp(s.camera.position.x, p.x + OFF_X + s.pointer.x * 0.7, 3, d);
    s.camera.position.y = THREE.MathUtils.damp(s.camera.position.y, p.y + OFF_Y + s.pointer.y * 0.45, 3, d);
    s.camera.position.z = THREE.MathUtils.damp(s.camera.position.z, p.z + 9.5, 3, d);
    look.current.lerp(ahead.clone().add(new THREE.Vector3(OFF_X, OFF_Y * 0.5, 0)), 0.12);
    s.camera.lookAt(look.current);
  });

  return (
    <group>
      <mesh geometry={tube}>
        <meshBasicMaterial color="#1a5f52" transparent opacity={0.55} />
      </mesh>
      {nodePts.map((p, i) => (
        <Node key={MILESTONES[i].id} pos={p} reached={reachedIds.has(MILESTONES[i].id)} active={i === activeIndex} />
      ))}
      <Dust />
    </group>
  );
}

export default function JourneyScene({
  progress, reachedIds, activeIndex, className = "",
}: { progress: number; reachedIds: Set<string>; activeIndex: number; className?: string }) {
  return (
    <div className={className}>
      <Canvas dpr={[1, 1.7]} gl={{ antialias: false }} camera={{ position: [0, 1, 5], fov: 55 }}>
        <color attach="background" args={["#05070a"]} />
        <fog attach="fog" args={["#05070a", 12, 46]} />
        <Path progress={progress} reachedIds={reachedIds} activeIndex={activeIndex} />
      </Canvas>
    </div>
  );
}
