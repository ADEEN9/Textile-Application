import { Canvas } from '@react-three/fiber'
import { PerspectiveCamera, OrbitControls } from '@react-three/drei'
/// <reference types="@react-three/fiber" />

interface Canvas3DProps {
  children: React.ReactNode
  cameraPos?: [number, number, number]
  background?: string
  className?: string
}

export default function Canvas3D({ 
  children, 
  cameraPos = [0, 0, 5],
  background = '#000000',
  className = 'w-full h-full'
}: Canvas3DProps) {
  return (
    <Canvas
      className={className}
      gl={{ 
        antialias: true, 
        alpha: true,
        precision: 'highp'
      }}
      style={{ background }}
    >
      <PerspectiveCamera makeDefault position={cameraPos} fov={75} near={0.1} far={1000} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, 10]} intensity={0.5} />
      <OrbitControls autoRotate={false} enableZoom={true} enablePan={true} />
      {children}
    </Canvas>
  )
}
