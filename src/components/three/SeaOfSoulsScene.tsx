import { useEffect, useMemo, useRef, useState, type FC } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { moonPhase } from '../../lib/moon';
import type { SeaOfSoulsSceneProps } from './sea.types';

/**
 * "Sea of Souls" — the Dark Hour moon over moving water, with drifting soul
 * motes. Rendered in two modes:
 *  - overlay:  light only (moon, halo, rays, water glints) on black, composited
 *              with `mix-blend-mode: screen` over the key art so the art stays.
 *  - backdrop: the full night-sea field, used behind internal pages.
 * Loaded lazily by SeaOfSouls.tsx; never mounted under reduced motion.
 */

const pointer = { x: 0, y: 0 };
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );
}

const fieldVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fieldFragment = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform vec2 uRes;
  uniform vec2 uPointer;
  uniform vec2 uMoon;
  uniform float uHorizon;
  uniform float uOverlay;
  uniform float uPhase;
  uniform float uIntensity;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 uv = vUv + uPointer * vec2(-0.012, 0.008);

    vec3 deep   = vec3(0.012, 0.043, 0.098);
    vec3 navy   = vec3(0.035, 0.149, 0.294);
    vec3 reload = vec3(0.082, 0.345, 0.839);
    vec3 cyan   = vec3(0.216, 0.851, 0.949);
    vec3 ice    = vec3(0.86, 0.94, 1.0);

    vec3 base = vec3(0.0);
    vec3 light = vec3(0.0);

    vec2 d = uv - uMoon;
    d.x *= aspect;
    float r = length(d);

    if (uv.y > uHorizon) {
      float t = (uv.y - uHorizon) / (1.0 - uHorizon);
      base = mix(navy * 1.15, deep, pow(t, 0.7));
      float haze = fbm(vec2(uv.x * aspect * 1.6 - uTime * 0.02, uv.y * 2.4 + uTime * 0.012));
      light += reload * 0.22 * smoothstep(0.45, 0.9, haze) * (1.0 - t);

      // moon disc, halo and slow rays
      float disc = smoothstep(0.074, 0.066, r);
      // tonight's real phase: a sphere lit from the sun's side
      vec2 q = d / 0.07;
      vec3 n = vec3(q, sqrt(max(0.0, 1.0 - dot(q, q))));
      float sun = uPhase * 6.28318;
      float lit = smoothstep(-0.04, 0.3, dot(n, vec3(sin(sun), 0.0, -cos(sun))));
      float maria = smoothstep(0.42, 0.66, fbm(q * 1.5 + 5.0)) * 0.42 + fbm(q * 5.0) * 0.16;
      // behind reading surfaces the moon is a blue shape, not a white disc
      vec3 face = mix(reload * 0.75, ice, uOverlay);
      light += face * (1.0 - maria) * lit * disc;
      light += cyan * (exp(-r * 7.0) * 0.45 + exp(-r * 20.0) * 0.5) * (1.0 - disc) * mix(0.35, 1.0, uOverlay);
      float ang = atan(d.y, d.x);
      float rays = pow(noise(vec2(ang * 7.0, uTime * 0.08)), 3.0) * exp(-r * 2.6) * 0.32;
      light += reload * rays;
    } else {
      float depth = (uHorizon - uv.y) / uHorizon;
      float z = 1.0 / (depth + 0.06);
      vec2 wp = vec2((uv.x - 0.5) * aspect * z * 0.6, z);
      float w1 = fbm(wp * vec2(1.4, 0.9) + vec2(uTime * 0.05, -uTime * 0.22));
      float w2 = fbm(wp * vec2(3.1, 1.7) + vec2(-uTime * 0.08, -uTime * 0.35));
      float ripple = w1 * 0.6 + w2 * 0.4;
      base = mix(navy, deep, depth * 0.85);
      light += reload * 0.38 * smoothstep(0.55, 0.85, ripple) * (1.0 - depth * 0.6);

      float colX = abs((uv.x - uMoon.x) * aspect + (ripple - 0.5) * 0.14 * depth);
      float streak = exp(-colX * colX * (70.0 - depth * 50.0)) * smoothstep(0.32, 0.75, w2);
      light += cyan * streak * 0.85 * (1.0 - depth * 0.5);
      light += ice * pow(streak, 3.0) * 0.55;
    }

    light += cyan * 0.22 * exp(-abs(uv.y - uHorizon) * 70.0);

    vec2 vq = vUv - 0.5;
    float vignette = smoothstep(0.95, 0.25, length(vq * vec2(1.1, 1.3)));

    vec3 col = mix(base + light, light, uOverlay) * uIntensity;
    col *= mix(1.0, vignette, 0.65);
    // Overlay: premultiplied light over the page (screen-like, no CSS blend seams)
    float a = mix(1.0, clamp(max(col.r, max(col.g, col.b)), 0.0, 1.0), uOverlay);
    gl_FragColor = vec4(col, a);
  }
`;

const moteVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (0.06 + aSeed * 0.14) + 4.0, 8.0) - 4.0;
    p.x += sin(uTime * 0.3 + aSeed * 20.0) * 0.18;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = (1.5 + aSeed * 4.5) * uPixel * (5.0 / -mv.z);
    vAlpha = (0.2 + 0.6 * aSeed) * smoothstep(-4.0, -2.4, p.y) * smoothstep(4.0, 2.4, p.y);
  }
`;

const moteFragment = /* glsl */ `
  precision mediump float;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d) * vAlpha;
    gl_FragColor = vec4(mix(vec3(0.216, 0.851, 0.949), vec3(1.0), 0.35) * a, a);
  }
`;

/** Deterministic PRNG so mote layout is pure and identical between mounts. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let r = Math.imul(a ^ (a >>> 15), 1 | a);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function makeMoteGeometry(count: number): THREE.BufferGeometry {
  const rand = mulberry32(0x5ea0f50 + count);
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rand() - 0.5) * 12;
    pos[i * 3 + 1] = (rand() - 0.5) * 8;
    pos[i * 3 + 2] = (rand() - 0.5) * 4;
    seed[i] = rand();
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  return g;
}

const Field: FC<Required<Omit<SeaOfSoulsSceneProps, 'motes'>>> = ({ mode, moon, horizon, intensity }) => {
  const { size } = useThree();
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const [uniforms] = useState(() => ({
    uTime: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uPointer: { value: new THREE.Vector2() },
    uMoon: { value: new THREE.Vector2(0.74, 0.78) },
    uHorizon: { value: 0.36 },
    uOverlay: { value: 0 },
    uIntensity: { value: 1 },
    uPhase: { value: moonPhase(new Date()).fraction },
  }));

  useEffect(() => {
    const u = matRef.current?.uniforms;
    if (!u) return;
    u.uRes.value.set(size.width, size.height);
    u.uMoon.value.set(moon[0], moon[1]);
    u.uHorizon.value = horizon;
    u.uOverlay.value = mode === 'overlay' ? 1 : 0;
    u.uIntensity.value = intensity;
  }, [size, moon, horizon, mode, intensity]);

  useFrame((_, delta) => {
    const u = matRef.current?.uniforms;
    if (!u) return;
    // three.js uniforms are mutable per-frame by design (R3F pattern), not React state
    // eslint-disable-next-line react-hooks/immutability
    u.uTime.value += Math.min(delta, 0.05);
    const p = u.uPointer.value as THREE.Vector2;
    p.x += (pointer.x - p.x) * 0.05;
    p.y += (pointer.y - p.y) * 0.05;
  });

  return (
    <mesh frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={fieldVertex}
        fragmentShader={fieldFragment}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
        transparent={mode === 'overlay'}
        blending={mode === 'overlay' ? THREE.CustomBlending : THREE.NormalBlending}
        blendSrc={THREE.OneFactor}
        blendDst={THREE.OneMinusSrcAlphaFactor}
      />
    </mesh>
  );
};

const Motes: FC<{ count: number }> = ({ count }) => {
  const { gl } = useThree();
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => makeMoteGeometry(count), [count]);
  const [uniforms] = useState(() => ({ uTime: { value: 0 }, uPixel: { value: 1 } }));

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    const u = matRef.current?.uniforms;
    if (u) u.uPixel.value = gl.getPixelRatio();
  }, [gl]);

  useFrame((state, delta) => {
    const u = matRef.current?.uniforms;
    // three.js uniforms are mutable per-frame by design (R3F pattern), not React state
    // eslint-disable-next-line react-hooks/immutability
    if (u) u.uTime.value += Math.min(delta, 0.05);
    const cam = state.camera;
    cam.position.x += (pointer.x * 0.45 - cam.position.x) * 0.04;
    cam.position.y += (-pointer.y * 0.3 - cam.position.y) * 0.04;
    cam.lookAt(0, 0, 0);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={moteVertex}
        fragmentShader={moteFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

const SeaOfSoulsScene: FC<SeaOfSoulsSceneProps> = ({
  mode,
  moon = [0.74, 0.78],
  horizon = 0.36,
  intensity = 1,
  motes = 220,
}) => (
  <Canvas
    className="p3r-sea-canvas"
    dpr={[1, 1.5]}
    camera={{ position: [0, 0, 6], fov: 50 }}
    gl={{ antialias: false, alpha: mode === 'overlay', premultipliedAlpha: true, powerPreference: 'low-power' }}
    onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    aria-hidden="true"
  >
    <Field mode={mode} moon={moon} horizon={horizon} intensity={intensity} />
    <Motes count={motes} />
  </Canvas>
);

export default SeaOfSoulsScene;
