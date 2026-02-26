import { useRef, useEffect, useState } from 'react'
import * as THREE from 'three'

interface Product3DProps {
  productName: string
  price: string
  image?: string
}

export function Product3DCard({ productName, price }: Product3DProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cubeRef = useRef<THREE.Mesh | null>(null)
  const [isHovering, setIsHovering] = useState(false)

  useEffect(() => {
    if (!containerRef.current) return

    // Scene setup
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x1a1a2e)
    sceneRef.current = scene

    // Camera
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
    renderer.shadowMap.enabled = true
    rendererRef.current = renderer
    containerRef.current.appendChild(renderer.domElement)

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7)
    scene.add(ambientLight)

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(5, 5, 5)
    scene.add(directionalLight)

    const pointLight = new THREE.PointLight(0xff6b6b, 1)
    pointLight.position.set(-5, 5, 5)
    scene.add(pointLight)

    // Create cube
    const geometry = new THREE.BoxGeometry(1.5, 1.5, 1.5)
    const materials = [
      new THREE.MeshPhongMaterial({ color: 0xff6b6b }),
      new THREE.MeshPhongMaterial({ color: 0x4ecdc4 }),
      new THREE.MeshPhongMaterial({ color: 0x45b7d1 }),
      new THREE.MeshPhongMaterial({ color: 0xf0a500 }),
      new THREE.MeshPhongMaterial({ color: 0xe74c3c }),
      new THREE.MeshPhongMaterial({ color: 0x9b59b6 }),
    ]
    const cube = new THREE.Mesh(geometry, materials)
    cube.castShadow = true
    cube.receiveShadow = true
    scene.add(cube)
    cubeRef.current = cube

    // Animation loop
    let animationId: number
    let rotationSpeed = 0.005
    const animate = () => {
      animationId = requestAnimationFrame(animate)

      // Rotation
      cube.rotation.x += rotationSpeed
      cube.rotation.y += rotationSpeed * 1.2

      renderer.render(scene, camera)
    }

    animationId = requestAnimationFrame(animate)

    // Mouse events
    const handleMouseEnter = () => {
      setIsHovering(true)
      rotationSpeed = 0.01
    }

    const handleMouseLeave = () => {
      setIsHovering(false)
      rotationSpeed = 0.005
    }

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
      geometry.dispose()
      materials.forEach(m => m.dispose())
      renderer.dispose()
    }
  }, [])

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-lg overflow-hidden border border-purple-500/30 hover:border-purple-500/70 transition-all duration-300">
      <div 
        ref={containerRef}
        className="w-full h-48 bg-slate-900"
      />
      <div className="p-4 space-y-2">
        <h3 className="text-lg font-semibold text-white truncate">{productName}</h3>
        <p className="text-sm text-gray-400">{price}</p>
        <button className={`w-full py-2 rounded-md font-medium transition-all duration-300 ${
          isHovering
            ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg'
            : 'bg-slate-700 text-gray-200 hover:bg-slate-600'
        }`}>
          {isHovering ? '3D View Active' : 'View Product'}
        </button>
      </div>
    </div>
  )
}
