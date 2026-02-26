import { useRef, useEffect, useState } from 'react'
import * as THREE from 'three'

interface Fabric3DFilterProps {
  fabricType: 'COTTON' | 'LINEN'
  isSelected: boolean
  onClick: () => void
}

export default function Fabric3DFilter({ fabricType, isSelected, onClick }: Fabric3DFilterProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const isHoveringRef = useRef(false)

  const fabricColors: Record<string, { primary: number; secondary: number }> = {
    COTTON: { primary: 0xd4a574, secondary: 0xf5deb3 },
    LINEN: { primary: 0xe8dcc8, secondary: 0xf0e6d2 },
  }

  const colors = fabricColors[fabricType]

  useEffect(() => {
    if (!containerRef.current) return

    // Scene setup
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      75,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      1000
    )
    camera.position.z = 2.5

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    renderer.setClearColor(0x1f2937, 0)
    containerRef.current.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7)
    scene.add(ambientLight)

    const pointLight = new THREE.PointLight(colors.secondary, 0.8)
    pointLight.position.set(5, 5, 5)
    scene.add(pointLight)

    // Create rotating cube
    const geometry = new THREE.BoxGeometry(0.8, 0.8, 0.8)
    const material = new THREE.MeshStandardMaterial({
      color: colors.primary,
      metalness: 0.2,
      roughness: 0.7,
      emissive: colors.primary,
      emissiveIntensity: isSelected ? 0.4 : 0.15,
    })
    const cube = new THREE.Mesh(geometry, material)
    scene.add(cube)

    // Animation loop
    let animationId: number
    const animate = () => {
      animationId = requestAnimationFrame(animate)

      const speed = isHoveringRef.current ? 0.01 : 0.004
      cube.rotation.x += speed * 0.7
      cube.rotation.y += speed

      renderer.render(scene, camera)
    }
    animationId = requestAnimationFrame(animate)

    // Handle window resize
    const handleResize = () => {
      if (!containerRef.current) return
      const width = containerRef.current.clientWidth
      const height = containerRef.current.clientHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    window.addEventListener('resize', handleResize)

    // Hover handlers
    const handleMouseEnter = () => {
      isHoveringRef.current = true
      setIsHovering(true)
    }

    const handleMouseLeave = () => {
      isHoveringRef.current = false
      setIsHovering(false)
    }

    containerRef.current.addEventListener('mouseenter', handleMouseEnter)
    containerRef.current.addEventListener('mouseleave', handleMouseLeave)

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
      if (containerRef.current) {
        containerRef.current.removeEventListener('mouseenter', handleMouseEnter)
        containerRef.current.removeEventListener('mouseleave', handleMouseLeave)
        if (renderer.domElement.parentNode === containerRef.current) {
          containerRef.current.removeChild(renderer.domElement)
        }
      }
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    }
  }, [fabricType, colors, isSelected])

  return (
    <button
      onClick={onClick}
      className={`relative h-24 rounded-lg overflow-hidden transition-all duration-300 border-2 group cursor-pointer ${
        isSelected
          ? 'border-yellow-500 shadow-lg shadow-yellow-500/50 scale-105'
          : 'border-slate-600 hover:border-yellow-400'
      } ${isHovering ? 'shadow-lg' : ''}`}
    >
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent">
        <p className={`text-xs font-semibold ${isSelected ? 'text-yellow-300' : 'text-white'}`}>
          {fabricType === 'COTTON' ? '🌾 Cotton' : '🌾 Linen'}
        </p>
      </div>
    </button>
  )
}
