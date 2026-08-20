"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { sampleSphere, seeds } from "@/lib/shapes";

const orbVert = /* glsl */ `
  uniform float uTime;
  uniform float uLevel;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vD;

  float wobble(vec3 p, float t) {
    return sin(p.x * 2.7 + t) * sin(p.y * 3.1 - t * 1.2) * sin(p.z * 2.3 + t * 0.8)
         + 0.5 * sin(p.x * 5.3 - t * 1.6) * sin(p.y * 4.7 + t) * sin(p.z * 6.1 - t * 0.6);
  }

  void main() {
    float t = uTime * 0.6;
    float d = wobble(normal * 1.6, t) * mix(0.13, 0.045, uLevel);
    vD = d;
    vec3 pos = position + normal * d;
    pos *= mix(0.78, 1.16, uLevel);

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const orbFrag = /* glsl */ `
  precision highp float;
  uniform float uLevel;
  uniform float uTime;
  uniform float uGain;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying vec3 vNormal;
  varying vec3 vView;
  varying float vD;

  void main() {
    float f = pow(1.0 - max(dot(normalize(vNormal), normalize(vView)), 0.0), 2.4);
    vec3 base = mix(uColA, uColB, clamp(uLevel * 0.85 + vD * 1.4, 0.0, 1.0));
    // Mostly rim: the body stays dark so the countdown sitting on top stays readable.
    vec3 col = base * (0.06 + pow(f, 1.4) * 1.5) + base * uLevel * 0.14;
    float alpha = (0.05 + f * 0.75) * uGain;
    gl_FragColor = vec4(col * uGain, alpha);
  }
`;

const haloVert = /* glsl */ `
  uniform float uTime;
  uniform float uLevel;
  attribute float aSeed;
  varying float vSeed;
  void main() {
    vSeed = aSeed;
    vec3 dir = normalize(position);
    float base = length(position);
    // particles are drawn in on the inhale, pushed out on the exhale
    float r = base * mix(2.3, 1.18, uLevel) + sin(uTime * 0.8 + aSeed * 26.0) * 0.06;
    float spin = uTime * (0.12 + aSeed * 0.2);
    float c = cos(spin), s = sin(spin);
    vec3 p = dir * r;
    p = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (0.012 + aSeed * 0.03) * (300.0 / -mv.z);
  }
`;

const haloFrag = /* glsl */ `
  precision highp float;
  uniform float uLevel;
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying float vSeed;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = dot(uv, uv);
    if (d > 0.25) discard;
    float a = smoothstep(0.25, 0.0, d);
    vec3 col = mix(uColA, uColB, vSeed);
    gl_FragColor = vec4(col, a * mix(0.25, 0.8, uLevel));
  }
`;

function Orb({ level, hue }: { level: number; hue: [string, string] }) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uGain: { value: 1 },
      uColA: { value: new THREE.Color(hue[0]) },
      uColB: { value: new THREE.Color(hue[1]) },
    }),
    [hue],
  );
  const halo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 2400;
    g.setAttribute("position", new THREE.BufferAttribute(sampleSphere(n, 1, 9), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds(n, 41), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
    return g;
  }, []);
  const haloU = useMemo(
    () => ({
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uColA: { value: new THREE.Color(hue[0]) },
      uColB: { value: new THREE.Color(hue[1]) },
    }),
    [hue],
  );
  const glowU = useMemo(
    () => ({
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uGain: { value: 0.42 },
      uColA: { value: new THREE.Color(hue[0]) },
      uColB: { value: new THREE.Color(hue[1]) },
    }),
    [hue],
  );
  const mesh = useRef<THREE.Mesh>(null);
  const orbMat = useRef<THREE.ShaderMaterial>(null);
  const glowMat = useRef<THREE.ShaderMaterial>(null);
  const haloMat = useRef<THREE.ShaderMaterial>(null);

  useFrame((s, d) => {
    // three clones the uniforms we pass in — mutate the materials' own copies.
    const u = orbMat.current?.uniforms;
    const h = haloMat.current?.uniforms;
    if (!u || !h) return;
    u.uTime.value = s.clock.elapsedTime;
    h.uTime.value = s.clock.elapsedTime;
    u.uLevel.value = THREE.MathUtils.damp(u.uLevel.value, level, 5, d);
    h.uLevel.value = u.uLevel.value;
    const g = glowMat.current?.uniforms;
    if (g) { g.uTime.value = u.uTime.value * 0.4; g.uLevel.value = u.uLevel.value; }
    if (mesh.current) {
      mesh.current.rotation.y += d * 0.12;
      mesh.current.rotation.x = Math.sin(s.clock.elapsedTime * 0.2) * 0.15;
    }
  });

  return (
    <group>
      <mesh ref={mesh}>
        <icosahedronGeometry args={[1, 32]} />
        <shaderMaterial
          ref={orbMat}
          uniforms={uniforms}
          vertexShader={orbVert}
          fragmentShader={orbFrag}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh scale={1.55}>
        <icosahedronGeometry args={[1, 8]} />
        <shaderMaterial
          ref={glowMat}
          uniforms={glowU}
          vertexShader={orbVert}
          fragmentShader={orbFrag}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <points geometry={halo} frustumCulled={false}>
        <shaderMaterial
          ref={haloMat}
          uniforms={haloU}
          vertexShader={haloVert}
          fragmentShader={haloFrag}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function BreathOrb({
  level, className = "", colors = ["#12a97c", "#4cc9f0"],
}: { level: number; className?: string; colors?: [string, string] }) {
  return (
    <div className={className}>
      <Canvas dpr={[1, 1.7]} gl={{ antialias: false }} camera={{ position: [0, 0, 4.6], fov: 45 }}>
        <Orb level={level} hue={colors} />
      </Canvas>
    </div>
  );
}
