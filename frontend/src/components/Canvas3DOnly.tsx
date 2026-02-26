import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export default function Canvas3DOnly() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const isHoveringRef = useRef(false)

  const handleMouseEnter = () => {
    isHoveringRef.current = true
    setIsHovering(true)
  }

  const handleMouseLeave = () => {
    isHoveringRef.current = false
    setIsHovering(false)
  }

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
    camera.position.z = 3

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    renderer.setClearColor(0x1e293b, 0.5)
    containerRef.current.appendChild(renderer.domElement)

    // Create cube with 6 different colors
    const geometry = new THREE.BoxGeometry(2, 2, 2)
    const materials = [
      new THREE.MeshStandardMaterial({ color: 0xff6b6b, metalness: 0.7, roughness: 0.3 }), // Red
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, metalness: 0.7, roughness: 0.3 }), // Cyan
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.7, roughness: 0.3 }), // Blue
      new THREE.MeshStandardMaterial({ color: 0xffa500, metalness: 0.7, roughness: 0.3 }), // Orange
      new THREE.MeshStandardMaterial({ color: 0x8b0000, metalness: 0.7, roughness: 0.3 }), // Dark Red
      new THREE.MeshStandardMaterial({ color: 0xc084fc, metalness: 0.7, roughness: 0.3 }), // Purple
    ]
    const cube = new THREE.Mesh(geometry, materials)
    scene.add(cube)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(10, 10, 10)
    scene.add(directionalLight)

    const pointLight = new THREE.PointLight(0x06b6d4, 1)
    pointLight.position.set(-10, -10, 10)
    scene.add(pointLight)

    // Animation variables
    const rotationSpeedX = 0.005
    const rotationSpeedY = 0.005
    let animationId: number

    // Animation loop
    const animate = () => {
      animationId = requestAnimationFrame(animate)

      const speed = isHoveringRef.current ? 0.01 : 0.005
      cube.rotation.x += rotationSpeedX + speed
      cube.rotation.y += rotationSpeedY + speed

      renderer.render(scene, camera)
    }
    animate()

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

    // Event listeners
    containerRef.current.addEventListener('mouseenter', handleMouseEnter)
    containerRef.current.addEventListener('mouseleave', handleMouseLeave)

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId)
      if (containerRef.current) {
        containerRef.current.removeEventListener('mouseenter', handleMouseEnter)
        containerRef.current.removeEventListener('mouseleave', handleMouseLeave)
        if (renderer.domElement.parentNode === containerRef.current) {
          containerRef.current.removeChild(renderer.domElement)
        }
      }
      window.removeEventListener('resize', handleResize)
      geometry.dispose()
      materials.forEach(m => m.dispose())
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`w-full h-full rounded-t-lg overflow-hidden transition-all duration-300 ${
        isHovering ? 'shadow-lg' : ''
      }`}
    />
  )
}
