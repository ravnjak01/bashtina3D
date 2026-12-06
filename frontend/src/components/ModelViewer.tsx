import { Component, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF, useProgress, Html } from '@react-three/drei';


interface ErrorBoundaryProps {
  children: React.ReactNode;
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('3D ModelViewer error:', error, info.componentStack);
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
          <p className="text-xs text-slate-600">Greška pri učitavanju ili prikazu 3D modela.</p>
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


function Model({ url }: { url: string }) {
  const { scene } = useGLTF(url);          // handles .glb and .gltf, Draco + Meshopt
  return <primitive object={scene} />;
}

function Loader() {
  const { progress } = useProgress();
  return <Html center><span className="text-xs text-slate-600">{Math.round(progress)}%</span></Html>;
}

export default function ModelViewer({ url }: { url: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === wrapRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggle = () =>
    document.fullscreenElement ? document.exitFullscreen() : wrapRef.current?.requestFullscreen();

  return (
    <div
      ref={wrapRef}
      className={`relative overflow-hidden bg-slate-100 ${full ? 'h-screen w-screen' : 'h-64 w-full rounded-lg'}`}
    >
      <ModelErrorBoundary resetKey={url}>
      <Canvas camera={{ fov: 45 }} dpr={[1, 2]}>
        <Suspense fallback={<Loader />}>
          <Stage environment="city" intensity={0.6} adjustCamera shadows={false}>
            <Model url={url} />
          </Stage>
        </Suspense>
        <OrbitControls makeDefault enableDamping autoRotate={!full} autoRotateSpeed={0.8} />
      </Canvas>
      </ModelErrorBoundary >

      <button
        onClick={toggle}
        className="absolute right-2 top-2 rounded bg-white/90 px-2 py-1 text-xs shadow"
      >
        {full ? 'Exit' : 'Full screen'}
      </button>
    </div>
  );
}