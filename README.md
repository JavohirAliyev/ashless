# Ashless

**Live: [ashless.vercel.app](https://ashless.vercel.app)**

An interactive quit-smoking companion built with Next.js 16 (App Router), React 19,
Tailwind v4 and three.js / react-three-fiber. Landing page plus seven working app screens,
all state kept in the browser.

```bash
npm run dev     # http://localhost:3000
npm run build
```

## The screens

| Route | What it is |
| --- | --- |
| `/` | Landing page. Particle hero that morphs a smoke plume into a pair of lungs, a scrubbable 15-year "time machine", a hold-to-ride-it-out craving demo, feature grid, voices, FAQ, CTA. |
| `/onboarding` | Four-step wizard: name, quit moment, cigarettes a day, pack price. Writes the profile everything else reads. |
| `/dashboard` | Live D:H:M:S clock, money kept, cigarettes not smoked, life reclaimed, tar avoided, a 3D lung whose tissue brightens as you recover, the 13-point recovery checklist, badges and a craving log. |
| `/journey` | Scroll-driven flythrough of the recovery timeline — the camera flies a spline past thirteen milestone nodes, lit if you have passed them. |
| `/breathe` | Box-breathing trainer. A displaced icosahedron inhales and empties with you; four patterns, adjustable cycle count, sessions logged. |
| `/craving` | Craving SOS. Rate the urge, name the trigger, then a real three-minute timer with a rising/falling urge ring and rotating coping prompts. Logs the outcome either way. |
| `/savings` | Every cigarette you didn't buy, rendered as an instanced 3D pile, plus what the money buys instead at five time horizons. |
| `/quiz` | Six-item nicotine dependence check (Fagerström-style), scored into a plan sized for the result. |

## Layout

```
src/
  app/                    one folder per route, all client components
  components/
    landing/              landing-page sections
    three/                the WebGL scenes
    ui/                   nav, footer, reveal-on-scroll, animated counter
  lib/
    health.ts             milestones, stats maths, craving curve
    shapes.ts             procedural point-cloud samplers (lungs, smoke, sphere)
    store.tsx             app state + localStorage persistence
```

### The 3D scenes

- **`MorphParticles`** — 16k GPU particles holding two target positions (a rising smoke
  plume and a lung volume) and interpolating between them in the vertex shader, staggered
  per particle so the form assembles in waves. Repelled by the cursor once it moves.
- **`LungHealth`** — the same lung point cloud, where each particle's seed is compared
  against your recovery score: below it the particle is bright tissue, above it it stays
  tarred, sags and jitters. Dragging the landing-page slider is literally moving that
  threshold.
- **`JourneyScene`** — a Catmull-Rom spline with a node per milestone; scroll position maps
  to distance along the curve, with the camera and its look-target sharing an offset so the
  path sits right of frame and the copy stays readable on the left.
- **`BreathOrb`** — an icosahedron displaced by summed sines, scaled by breath level, inside
  an additive fresnel shell with a particle halo that draws in on the inhale.
- **`CigaretteField`** — one instanced cigarette per cigarette avoided (capped at 1,800),
  laid out in a phyllotaxis disc and revealed progressively.

The lung geometry is not a model file — it is rejection-sampled in `lib/shapes.ts` from an
implicit function: two tapered flattened ellipsoids, a mediastinal gap, a cardiac notch
carved out of the left lobe, plus a trachea and two bronchi.

### Notes for anyone extending this

- **Uniforms**: three clones the `uniforms` object you pass to `<shaderMaterial>`, so per-frame
  updates must mutate `materialRef.current.uniforms`, not the memoized object you handed in.
- **No postprocessing**: bloom is faked in-shader (soft sprite cores, additive glow shells)
  rather than through `EffectComposer`, which cost more than it was worth here.
- **Hydration**: `useTick()` starts at `0` rather than `Date.now()` so server and first client
  render agree; anything time-dependent renders neutral until mount.

## Data and disclaimers

Nothing leaves the browser — profile, cravings, quiz score and badges all live in
`localStorage` under `ashless.state.v1`. There is no backend and no analytics.

The recovery timings follow the cessation timeline published by major health bodies; the
"tissue recovered" percentage is a smooth curve fitted to those checkpoints, not a clinical
measurement. The testimonials are written for the demo. This is a motivational tool, not
medical advice.
