/// <reference types="@react-three/fiber" />
import { useRef, useEffect } from 'react'
import * as THREE from 'three'

interface RotatingCubeProps {
  size?: number
  speed?: number
  colors?: string[]
}

export function RotatingCube({ 
  size = 2, 
  speed = 0.005,
  colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f0a500', '#e74c3c', '#9b59b6']
}: RotatingCubeProps) {
  const meshRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const animation = () => {
      mesh.rotation.x += speed
      mesh.rotation.y += speed * 1.2
      mesh.rotation.z += speed * 0.8
      requestAnimationFrame(animation)
    }
    
    const id = requestAnimationFrame(animation)
    return () => cancelAnimationFrame(id)
  }, [speed])

  const geometry = new THREE.BoxGeometry(size, size, size)
  const materials = colors.map(color => new THREE.MeshPhongMaterial({ color }))

  return (
    <mesh ref={meshRef} geometry={geometry} material={materials} castShadow receiveShadow>
      <boxGeometry args={[size, size, size]} />
      {colors.map((color, i) => (
        <meshPhongMaterial key={i} color={color} attach={`material-${i}`} />
      ))}
    </mesh>
  )
}
