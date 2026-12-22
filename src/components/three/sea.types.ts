/**
 * Shared types for the Sea of Souls WebGL scene.
 * Kept in a separate file so the props interface can be imported without
 * pulling in three.js or @react-three/fiber (which would defeat the lazy chunk).
 */
export interface SeaOfSoulsSceneProps {
  mode: 'overlay' | 'backdrop';
  /** Moon centre in uv space (0..1, origin bottom-left). */
  moon?: [number, number];
  /** Horizon height in uv space. */
  horizon?: number;
  intensity?: number;
  motes?: number;
}