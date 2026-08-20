"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { sampleLungs, sampleSmoke, seeds } from "@/lib/shapes";

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uSize;
  uniform vec3  uPointer;
  uniform float uDisperse;

  attribute vec3  aSmoke;
  attribute vec3  aClean;
  attribute float aSeed;

  varying float vMix;
  varying float vSeed;
  varying float vGlow;

  // cheap value noise
  float n3(vec3 p){
    return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  }

  void main() {
    float s = aSeed;
    float m = clamp(uMorph, 0.0, 1.0);
    // stagger the morph so particles arrive in waves
    float local = clamp((m - s * 0.35) / 0.65, 0.0, 1.0);
    local = local * local * (3.0 - 2.0 * local);

    // smoke drifts upward and churns; clean form breathes gently
    vec3 smoke = aSmoke;
    float rise = mod(uTime * 0.22 + s * 3.4, 3.6);
    smoke.y += rise - 1.8;
    smoke.y = mod(smoke.y + 1.8, 3.6) - 1.8;
    float churn = 0.28 * (0.4 + s);
    smoke.x += sin(uTime * 0.7 + s * 20.0 + smoke.y * 1.6) * churn;
    smoke.z += cos(uTime * 0.6 + s * 14.0 + smoke.y * 1.3) * churn * 0.7;

    vec3 clean = aClean;
    float breath = 1.0 + sin(uTime * 0.85) * 0.035;
    clean *= breath;
    clean += vec3(
      sin(uTime * 0.9 + s * 30.0),
      cos(uTime * 0.8 + s * 21.0),
      sin(uTime * 1.1 + s * 12.0)
    ) * 0.012;

    vec3 pos = mix(smoke, clean, local);

    // pointer repulsion
    vec3 toP = pos - uPointer;
    float d = length(toP);
    float push = smoothstep(1.1, 0.0, d) * 0.55;
    pos += normalize(toP + 1e-4) * push;

    // scroll dispersal
    pos += normalize(pos + 1e-4) * uDisperse * (0.6 + s * 1.4);

    vMix = local;
    vSeed = s;
    vGlow = push;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = uSize * (0.5 + s * 0.9) * mix(1.35, 0.85, local);
    gl_PointSize = size * (300.0 / -mv.z);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  uniform float uOpacity;
  uniform vec3 uAsh;
  uniform vec3 uCleanA;
  uniform vec3 uCleanB;
  varying float vMix;
  varying float vSeed;
  varying float vGlow;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = dot(uv, uv);
    if (d > 0.25) discard;
    float core = smoothstep(0.06, 0.0, d);
    float alpha = smoothstep(0.25, 0.0, d) * 0.55 + core * 0.7;

    vec3 clean = mix(uCleanA, uCleanB, vSeed);
    vec3 col = mix(uAsh, clean, vMix);
    col += vGlow * 0.5 + core * 0.35;
    col *= mix(0.75, 1.25, vSeed);

    gl_FragColor = vec4(col, alpha * uOpacity * mix(0.55, 0.95, vMix));
  }
`;

export type MorphParticlesProps = {
  count?: number;
  /** 0 = smoke, 1 = lungs */
  morph: number;
  disperse?: number;
  size?: number;
  opacity?: number;
};

export default function MorphParticles({
  count = 14000, morph, disperse = 0, size = 0.05, opacity = 1,
}: MorphParticlesProps) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const group = useRef<THREE.Group>(null);
  const pointer = useRef(new THREE.Vector3(99, 99, 99));
  const active = useRef(false);

  useEffect(() => {
    const on = () => { active.current = true; };
    window.addEventListener("pointermove", on, { once: true, passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);

  const { geometry, uniforms } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const smoke = sampleSmoke(count);
    const clean = sampleLungs(count);
    const sd = seeds(count);
    g.setAttribute("position", new THREE.BufferAttribute(smoke.slice(), 3));
    g.setAttribute("aSmoke", new THREE.BufferAttribute(smoke, 3));
    g.setAttribute("aClean", new THREE.BufferAttribute(clean, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(sd, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);

    const u = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uSize: { value: size },
      uOpacity: { value: opacity },
      uDisperse: { value: 0 },
      uPointer: { value: new THREE.Vector3(99, 99, 99) },
      uAsh: { value: new THREE.Color("#6b7280") },
      uCleanA: { value: new THREE.Color("#3ee6b0") },
      uCleanB: { value: new THREE.Color("#4cc9f0") },
    };
    return { geometry: g, uniforms: u };
  }, [count, size, opacity]);

  useFrame((state, delta) => {
    // NOTE: three clones the `uniforms` object we hand to the material, so we have to
    // mutate the material's own copy — the memoized one is only the initial value.
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = state.clock.elapsedTime;
    u.uMorph.value = THREE.MathUtils.damp(u.uMorph.value, morph, 3, delta);
    u.uDisperse.value = THREE.MathUtils.damp(u.uDisperse.value, disperse, 4, delta);
    u.uOpacity.value = opacity;

    // Project the pointer onto the z=0 plane — but only once it has actually moved,
    // otherwise it sits at the origin and blows the whole cloud apart.
    const p = state.pointer;
    if (active.current) pointer.current.set(p.x * 2.6, p.y * 1.9, 0);
    (u.uPointer.value as THREE.Vector3).lerp(pointer.current, 0.12);

    if (group.current) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.14) * 0.3 + p.x * 0.28;
      group.current.rotation.x = -p.y * 0.16;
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
