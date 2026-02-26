import { useRef, useEffect, useState } from 'react'
import * as THREE from 'three'

interface Fabric3DShowcaseProps {
  fabricType?: 'cotton' | 'linen' | 'silk' | 'wool'
  title?: string
}

export default function Fabric3DShowcase({ fabricType = 'cotton', title = 'Premium Fabrics' }: Fabric3DShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const isHoveringRef = useRef(false)

  const fabricColors: Record<string, { primary: number; secondary: number; accent: number }> = {
    cotton: { primary: 0xd4a574, secondary: 0xf5deb3, accent: 0xa0826d },
    linen: { primary: 0xe8dcc8, secondary: 0xf0e6d2, accent: 0xd4c4a8 },
    silk: { primary: 0xb8860b, secondary: 0xdaa520, accent: 0x8b6914 },
    wool: { primary: 0x8b7355, secondary: 0xa0826d, accent: 0x6b5344 },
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
    camera.position.z = 4

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight)
    renderer.setClearColor(0x1f2937, 0.1)
    containerRef.current.appendChild(renderer.domElement)

    // Lighting - warm lighting for fabric
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffdab9, 0.9)
    directionalLight.position.set(10, 10, 10)
    scene.add(directionalLight)

    const pointLight = new THREE.PointLight(colors.secondary, 0.7)
    pointLight.position.set(-10, -5, 8)
    scene.add(pointLight)

    // Create fabric swatches (planes) in a circle
    const swatchCount = 6
    const swatchGeometry = new THREE.PlaneGeometry(1.2, 1.2)

    const swatches: THREE.Mesh[] = []
    for (let i = 0; i < swatchCount; i++) {
      const angle = (i / swatchCount) * Math.PI * 2
      const radius = 2

      // Alternate between primary, secondary, and accent colors
      const colorArray = [colors.primary, colors.secondary, colors.accent]
      const color = colorArray[i % colorArray.length]

      const material = new THREE.MeshStandardMaterial({
        color,
        metalness: 0.1,
        roughness: 0.7,
        emissive: color,
        emissiveIntensity: 0.15,
      })

      const swatch = new THREE.Mesh(swatchGeometry, material)
      swatch.position.x = Math.cos(angle) * radius
      swatch.position.y = Math.sin(angle) * radius
      swatch.rotation.z = angle

      swatches.push(swatch)
      scene.add(swatch)
    }

    // Create central rotating cube (main fabric display)
    const cubeGeometry = new THREE.BoxGeometry(1, 1, 1)
    const cubeMaterial = new THREE.MeshStandardMaterial({
      color: colors.primary,
      metalness: 0.15,
      roughness: 0.75,
      emissive: colors.primary,
      emissiveIntensity: 0.2,
    })
    const centralCube = new THREE.Mesh(cubeGeometry, cubeMaterial)
    scene.add(centralCube)

    // Animation loop
    let animationId: number
    const animate = () => {
      animationId = requestAnimationFrame(animate)

      const speed = isHoveringRef.current ? 0.008 : 0.003

      // Rotate central cube
      centralCube.rotation.x += speed * 0.6
      centralCube.rotation.y += speed

      // Rotate swatches around the cube
      swatches.forEach((swatch, index) => {
        const angle = (index / swatchCount) * Math.PI * 2 + Date.now() * 0.0003
        const radius = 2
        swatch.position.x = Math.cos(angle) * radius
        swatch.position.y = Math.sin(angle) * radius
        swatch.rotation.z = angle
        swatch.rotation.y += speed * 0.5
      })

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
      swatchGeometry.dispose()
      cubeGeometry.dispose()
      cubeMaterial.dispose()
      swatches.forEach(s => {
        const mat = s.material as THREE.Material
        mat.dispose()
      })
      renderer.dispose()
    }
  }, [fabricType, colors])

  return (
    <div className="w-full h-80 rounded-xl overflow-hidden bg-gradient-to-br from-gray-900 to-gray-800 border border-yellow-800/30">
      <div
        ref={containerRef}
        className={`w-full h-full transition-all duration-300 ${
          isHovering ? 'shadow-lg shadow-yellow-600/30' : ''
        }`}
      />
      <div className="absolute bottom-4 left-4 right-4 z-10 pointer-events-none">
        <p className="text-sm font-semibold text-yellow-100">{title}</p>
        <p className="text-xs text-yellow-200/70 mt-1">Hover to explore • Handcrafted Quality</p>
      </div>
    </div>
  )
}
