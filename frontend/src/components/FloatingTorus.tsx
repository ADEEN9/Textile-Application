/// <reference types="@react-three/fiber" />
import { useRef, useEffect } from 'react'
import type { Mesh, Group } from 'three'

interface FloatingTorusProps {
  radius?: number
  speed?: number
  color?: string
  floatSpeed?: number
}

export function FloatingTorus({ 
  radius = 1.5,
  speed = 0.002,
  color = '#00ff88',
  floatSpeed = 1
}: FloatingTorusProps) {
  const meshRef = useRef<Mesh | null>(null)
  const groupRef = useRef<Group | null>(null)
  let time = 0

  useEffect(() => {
    const mesh = meshRef.current
    const group = groupRef.current
    if (!mesh || !group) return

    const animation = () => {
      time += 0.01
      
      // Rotation
      mesh.rotation.x += speed
      mesh.rotation.y += speed * 1.5
      
      // Floating motion
      group.position.y = Math.sin(time * floatSpeed) * 0.5
      
      requestAnimationFrame(animation)
    }
    
    const id = requestAnimationFrame(animation)
    return () => cancelAnimationFrame(id)
  }, [speed, floatSpeed])

  return (
    <group ref={groupRef}>
      <mesh ref={meshRef} castShadow receiveShadow>
        <torusGeometry args={[radius, radius * 0.3, 16, 32]} />
        <meshPhongMaterial 
          color={color} 
          emissive={color}
          emissiveIntensity={0.5}
          shininess={100}
        />
      </mesh>
    </group>
  )
}
