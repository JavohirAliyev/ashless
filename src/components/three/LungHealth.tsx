"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { sampleLungs, seeds } from "@/lib/shapes";

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uHealth;
  uniform float uBreath;
  attribute float aSeed;
  varying float vTar;
  varying float vSeed;

  void main() {
    float s = aSeed;
    // Particles whose seed exceeds the health score are still "tarred".
    float tar = smoothstep(uHealth - 0.06, uHealth + 0.06, s);
    vTar = tar;
    vSeed = s;

    vec3 pos = position;
    // healthy tissue expands with the breath; tar sags and jitters
    float b = 1.0 + uBreath * 0.055;
    pos *= mix(b, 1.0, tar);
    pos.y -= tar * (0.06 + 0.05 * sin(uTime * 0.6 + s * 30.0));
    pos.x += tar * sin(uTime * 1.3 + s * 44.0) * 0.02;
    pos += normalize(pos + 1e-4) * sin(uTime * 0.9 + s * 25.0) * 0.008;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = mix(0.045, 0.030, tar) * (300.0 / -mv.z);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  uniform vec3 uTarCol;
  uniform vec3 uWellA;
  uniform vec3 uWellB;
  varying float vTar;
  varying float vSeed;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = dot(uv, uv);
    if (d > 0.25) discard;
    float a = smoothstep(0.25, 0.02, d);
    vec3 well = mix(uWellA, uWellB, vSeed);
    vec3 col = mix(well, uTarCol, vTar);
    gl_FragColor = vec4(col, a * mix(0.95, 0.45, vTar));
  }
`;

function Lungs({ health, count = 20000 }: { health: number; count?: number }) {
  const group = useRef<THREE.Group>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);

  const { geometry, uniforms } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(sampleLungs(count, 5), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds(count, 23), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3);
    return {
      geometry: g,
      uniforms: {
        uTime: { value: 0 },
        uHealth: { value: 0 },
        uBreath: { value: 0 },
        uTarCol: { value: new THREE.Color("#4a3f36") },
        uWellA: { value: new THREE.Color("#3ee6b0") },
        uWellB: { value: new THREE.Color("#4cc9f0") },
      },
    };
  }, [count]);

  useFrame((s, d) => {
    // three clones the uniforms we pass in — mutate the material's own copy.
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = s.clock.elapsedTime;
    u.uHealth.value = THREE.MathUtils.damp(u.uHealth.value, health, 2, d);
    u.uBreath.value = Math.sin(s.clock.elapsedTime * 0.9);
    if (group.current) {
      group.current.rotation.y += d * 0.16;
      group.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.3) * 0.03;
    }
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={mat}
          uniforms={uniforms}
          vertexShader={vert}
          fragmentShader={frag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function LungHealth({ health, className = "" }: { health: number; className?: string }) {
  return (
    <div className={className}>
      <Canvas dpr={[1, 1.7]} gl={{ antialias: false }} camera={{ position: [0, 0, 4.1], fov: 45 }}>
        <Lungs health={health} />
      </Canvas>
    </div>
  );
}
