import * as THREE from 'three'

/**
 * Create a rotating cube geometry
 */
export function createRotatingCube(size: number = 2, colors: string[] = []) {
  const geometry = new THREE.BoxGeometry(size, size, size)
  
  const defaultColors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f0a500', '#e74c3c', '#9b59b6']
  const materialColors = colors.length > 0 ? colors : defaultColors

  const materials = materialColors.map(color => 
    new THREE.MeshPhongMaterial({ color })
  )

  return new THREE.Mesh(geometry, materials)
}

/**
 * Create a floating torus
 */
export function createFloatingTorus(radius: number = 1.5, color: string = '#00ff88') {
  const geometry = new THREE.TorusGeometry(radius, radius * 0.3, 16, 32)
  const material = new THREE.MeshPhongMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.5,
    shininess: 100,
  })
  return new THREE.Mesh(geometry, material)
}

/**
 * Create particle system
 */
export function createParticleSystem(count: number = 100, color: string = '#00ffff') {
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
    color,
    sizeAttenuation: true,
  })

  return new THREE.Points(geometry, material)
}

/**
 * Animate cube rotation
 */
export function animateCubeRotation(
  cube: THREE.Mesh,
  speed: number = 0.005,
  callback: () => void
) {
  const animate = () => {
    cube.rotation.x += speed
    cube.rotation.y += speed * 1.2
    cube.rotation.z += speed * 0.8
    callback()
  }

  return animate
}

/**
 * Animate floating motion
 */
export function animateFloating(
  object: THREE.Object3D,
  amplitude: number = 0.5,
  speed: number = 1,
  callback: () => void
) {
  let time = 0
  const animate = () => {
    time += 0.01
    object.position.y = Math.sin(time * speed) * amplitude
    callback()
  }

  return animate
}

/**
 * Create scene with lighting
 */
export function createSceneWithLighting() {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0e27)

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
  directionalLight.position.set(10, 10, 10)
  directionalLight.castShadow = true
  scene.add(directionalLight)

  const pointLight = new THREE.PointLight(0x00ff88, 1)
  pointLight.position.set(-10, -10, 10)
  scene.add(pointLight)

  return scene
}

/**
 * Setup camera
 */
export function setupCamera(width: number, height: number, z: number = 5) {
  const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
  camera.position.z = z
  return camera
}

/**
 * Setup renderer
 */
export function setupRenderer(container: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  container.appendChild(renderer.domElement)
  return renderer
}

/**
 * Animate particles
 */
export function animateParticles(
  particles: THREE.Points,
  count: number = 100,
  speed: number = 0.001,
  callback: () => void
) {
  const animate = () => {
    const posAttr = particles.geometry.attributes.position as THREE.BufferAttribute
    const pos = posAttr.array as Float32Array

    for (let i = 0; i < count * 3; i += 3) {
      pos[i] += (Math.random() - 0.5) * speed
      pos[i + 1] += (Math.random() - 0.5) * speed
      pos[i + 2] += (Math.random() - 0.5) * speed

      // Wrap around
      if (Math.abs(pos[i]) > 10) pos[i] *= -0.9
      if (Math.abs(pos[i + 1]) > 10) pos[i + 1] *= -0.9
      if (Math.abs(pos[i + 2]) > 10) pos[i + 2] *= -0.9
    }

    posAttr.needsUpdate = true
    particles.rotation.x += 0.0001
    particles.rotation.y += 0.0002

    callback()
  }

  return animate
}

/**
 * Create glow effect (post-processing alternative)
 */
export function addGlowToMaterial(material: THREE.Material, glowColor: string = '#00ff88') {
  if (material instanceof THREE.MeshPhongMaterial) {
    material.emissive.setHex(parseInt(glowColor.replace('#', '0x')))
    material.emissiveIntensity = 0.5
  }
  return material
}

/**
 * Cleanup resources
 */
export function cleanupScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose()
      if (Array.isArray(object.material)) {
        object.material.forEach(m => m.dispose())
      } else {
        object.material.dispose()
      }
    }
  })

  renderer.dispose()
}
