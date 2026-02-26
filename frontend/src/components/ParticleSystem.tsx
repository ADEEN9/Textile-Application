import { useRef, useEffect } from 'react'
import * as THREE from 'three'

interface ParticleSystemProps {
  count?: number
  color?: string
  speed?: number
}

export function ParticleSystem({ 
  count = 100,
  color = '#00ffff',
  speed = 0.001
}: ParticleSystemProps) {
  const containerRef = useRef<THREE.Group>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Create particles
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20
      positions[i + 1] = (Math.random() - 0.5) * 20
      positions[i + 2] = (Math.random() - 0.5) * 20
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({ 
      size: 0.1, 
      color: color,
      sizeAttenuation: true 
    })

    const points = new THREE.Points(geometry, material)
    containerRef.current.add(points)

    let animationId: number
    const animate = () => {
      const posAttr = geometry.attributes.position as THREE.BufferAttribute
      const pos = posAttr.array as Float32Array
      
      for (let i = 0; i < count * 3; i += 3) {
        pos[i] += (Math.random() - 0.5) * speed
        pos[i + 1] += (Math.random() - 0.5) * speed
        pos[i + 2] += (Math.random() - 0.5) * speed

        if (Math.abs(pos[i]) > 10) pos[i] *= -0.9
        if (Math.abs(pos[i + 1]) > 10) pos[i + 1] *= -0.9
        if (Math.abs(pos[i + 2]) > 10) pos[i + 2] *= -0.9
      }

      posAttr.needsUpdate = true
      points.rotation.x += 0.0001
      points.rotation.y += 0.0002

      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)
    
    return () => {
      cancelAnimationFrame(animationId)
      geometry.dispose()
      material.dispose()
      containerRef.current?.remove(points)
    }
  }, [count, speed, color])

  return null
}

// For use in Canvas - this needs to be used differently
export function Particles({ 
  count = 100,
  color = '#00ffff',
  speed = 0.001
}: ParticleSystemProps) {
  useEffect(() => {
    <ParticleSystem count={count} color={color} speed={speed} />
  }, [count, color, speed])
  
  return null
}
