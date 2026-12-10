
import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';

import { Canvas, useLoader } from '@react-three/fiber';
import {
  OrbitControls,
  Stage,
  useGLTF,
  useProgress,
} from '@react-three/drei';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error(
      '3D ModelViewer error:',
      error,
      info.componentStack
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
          <p className="text-xs text-slate-600">
            Greška pri učitavanju ili prikazu 3D modela.
          </p>

          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="rounded bg-slate-800 px-3 py-1 text-xs text-white hover:bg-slate-700"
          >
            Pokušaj ponovo
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);

  return <primitive object={scene} />;
}

function FbxModel({ url }: { url: string }) {
  const model = useLoader(FBXLoader, url);

  return <primitive object={model} />;
}

function ObjModel({ url }: { url: string }) {
  const model = useLoader(OBJLoader, url);

  return <primitive object={model} />;
}

function Model({ url }: { url: string }) {
  const path = url.split(/[?#]/, 1)[0].toLowerCase();

  if (path.endsWith('.fbx')) {
    return <FbxModel url={url} />;
  }

  if (path.endsWith('.obj')) {
    return <ObjModel url={url} />;
  }

  return <GltfModel url={url} />;
}

// Loader izvan Canvas komponente
function LoaderOverlay() {
  const { active, progress } = useProgress();

  if (!active) return null;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/80">
      <div className="text-center">
        <div className="mb-2 h-1.5 w-32 overflow-hidden rounded-full bg-slate-300">
          <div
            className="h-full rounded-full bg-slate-700 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        <span className="text-xs text-slate-600">
          Učitavanje modela {Math.round(progress)}%
        </span>
      </div>
    </div>
  );
}

interface ModelViewerProps {
  url: string;
}

export default function ModelViewer({ url }: ModelViewerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);

  const [full, setFull] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setFull(
        document.fullscreenElement === wrapRef.current
      );
    };

    document.addEventListener('fullscreenchange', onChange);

    return () => {
      document.removeEventListener('fullscreenchange', onChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await wrapRef.current?.requestFullscreen();
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden bg-slate-100 ${
        full ? 'h-screen w-screen' : 'h-64 w-full rounded-lg'
      }`}
    >
      <ModelErrorBoundary key={url}>
        <Canvas
          camera={{ position: [0, 0, 5], fov: 45 }}
          dpr={[1, 2]}
        >
          <Suspense fallback={null}>
            <Stage
              intensity={0.6}
              adjustCamera
              shadows={false}
            >
              <Model url={url} />
            </Stage>
          </Suspense>

          <OrbitControls
            makeDefault
            enableDamping
            autoRotate={!full}
            autoRotateSpeed={0.8}
            minDistance={1}
            maxDistance={20}
          />
        </Canvas>
      </ModelErrorBoundary>

      <LoaderOverlay />

      <button
        type="button"
        onClick={toggleFullscreen}
        className="absolute right-2 top-2 z-20 rounded bg-white/90 px-2 py-1 text-xs shadow hover:bg-white"
      >
        {full ? 'Exit' : 'Full screen'}
      </button>
    </div>
  );
}
