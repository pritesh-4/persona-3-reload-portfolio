import { Component, lazy, Suspense, useState, type FC, type ReactNode } from 'react';
import { useMotionAllowed } from '../../hooks/useMotionAllowed';
import type { SeaOfSoulsSceneProps } from '../three/sea.types';
import '../../styles/sea.css';

const SeaOfSoulsScene = lazy(() => import('../three/SeaOfSoulsScene'));

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface SeaOfSoulsProps extends SeaOfSoulsSceneProps {
  className?: string;
}

/**
 * Lazy WebGL layer. Renders nothing under reduced motion or without WebGL,
 * so the static artwork underneath is always the fallback.
 */
export const SeaOfSouls: FC<SeaOfSoulsProps> = ({ className, ...scene }) => {
  const motionAllowed = useMotionAllowed();
  const [webgl] = useState(() => typeof document !== 'undefined' && hasWebGL());

  if (!motionAllowed || !webgl) return null;

  return (
    <div className={`p3r-sea p3r-sea--${scene.mode} ${className ?? ''}`} aria-hidden="true">
      <SceneBoundary>
        <Suspense fallback={null}>
          <SeaOfSoulsScene {...scene} />
        </Suspense>
      </SceneBoundary>
    </div>
  );
};
