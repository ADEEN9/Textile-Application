import { useRef, useEffect } from 'react'
import * as THREE from 'three'

export function Hero3D() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const width = containerRef.current.clientWidth
    const height = containerRef.current.clientHeight

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x071026)

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000)
    camera.position.set(0, 0, 6)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    containerRef.current.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambient)
    const dir = new THREE.DirectionalLight(0xffffff, 0.6)
    dir.position.set(5, 10, 7)
    scene.add(dir)

  // Create a stacked canvas-textured front plane with a dark slab behind it
  // to give a 3D depth impression for 'Dheen Textiles'.
    const group = new THREE.Group()
    scene.add(group)

  // (text mesh references are managed via group children)

    const createStackedTextFromCanvas = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 2048
      canvas.height = 512
      const ctx = canvas.getContext('2d')!
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.font = 'bold 96px Playfair, serif'
      ctx.fillStyle = '#FFE082'
      ctx.fillText('Dheen Textiles', canvas.width / 2, canvas.height * 0.35)
      ctx.font = '600 28px Inter, sans-serif'
      ctx.fillStyle = '#FFD88A'
      ctx.fillText('Tailors • Premium Fabrics', canvas.width / 2, canvas.height * 0.7)

      const texture = new THREE.CanvasTexture(canvas)
      texture.needsUpdate = true
      const aspect = canvas.width / canvas.height
      const w = 6 * aspect
      const h = 6

      // front textured plane
      const planeGeo = new THREE.PlaneGeometry(w, h)
      const planeMat = new THREE.MeshStandardMaterial({ map: texture, transparent: true })
      const front = new THREE.Mesh(planeGeo, planeMat)
      front.position.set(0, 0, 0)
      front.castShadow = false
      group.add(front)

      // create a stacked slab behind the front plane to give a 3D 'depth' impression
      const slabMaterial = new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.1, roughness: 0.9 })
      const slabDepth = 0.28
      const slices = 6
      for (let i = 1; i <= slices; i++) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, slabDepth / slices), slabMaterial)
        box.position.set(0, 0, - (i * (slabDepth / slices)))
        group.add(box)
      }
    }

    // create stacked textured text (fallback + fake-3D)
    createStackedTextFromCanvas()

    // White 'liquid' mask shader plane in front that reveals the text as it moves left
    const liquidUniforms = {
      uTime: { value: 0 },
      uOffset: { value: 0.5 }, // 0.5 = partially revealed, -0.2 = fully revealed
      uScale: { value: 3.0 }
    }

    const liquidVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`

    const liquidFrag = `precision mediump float; varying vec2 vUv; uniform float uTime; uniform float uOffset; uniform float uScale;
      // Simple wave function to create a liquid edge
      float wave(float x){ return sin((x + uTime * 0.6) * 10.0) * 0.06 * uScale; }
      void main(){
        // edge controls where the white liquid boundary is (moves left as offset decreases)
        float edge = uOffset + wave(vUv.y);
        // smoothstep: left side (vUv.x < edge) is white/opaque, right side is transparent
        float alpha = smoothstep(edge - 0.05, edge + 0.05, vUv.x);
        // white liquid on left, transparent on right (revealing text below)
        gl_FragColor = vec4(vec3(1.0), alpha);
      }`

    const liquidMat = new THREE.ShaderMaterial({
      transparent: true,
      uniforms: liquidUniforms,
      vertexShader: liquidVert,
      fragmentShader: liquidFrag,
      depthTest: false,
      side: THREE.DoubleSide
    })

  const liquidGeo = new THREE.PlaneGeometry(12, 6)
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat)
  liquidMesh.position.set(0, 0, 0.35)
  group.add(liquidMesh)

    // pointer interaction to spin the group
    let isPointerDown = false
    let lastX = 0
    const onPointerDown = (e: PointerEvent) => { isPointerDown = true; lastX = e.clientX }
    const onPointerUp = () => { isPointerDown = false }
    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerDown) return
      const dx = e.clientX - lastX
      group.rotation.y += dx * 0.005
      lastX = e.clientX
    }

    containerRef.current.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointermove', onPointerMove)

    // Animate: move liquid left over ~3s to reveal text, then settle
    let start = performance.now()
    const animate = (t: number) => {
      const now = (t - start) / 1000
      liquidUniforms.uTime.value = now
      // Animate offset from 0.5 -> -0.3 over 3s to reveal text from left to right
      const progress = Math.min(now / 3, 1.0)
      liquidUniforms.uOffset.value = 0.5 - (0.8 * progress)

      // gentle idle rotation
      group.rotation.y += 0.002

      renderer.render(scene, camera)
      requestAnimationFrame(animate)
    }
    const rafId = requestAnimationFrame(animate)

    // Resize handling
    const handleResize = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    // Cleanup
    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', handleResize)
      containerRef.current?.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      window.removeEventListener('pointermove', onPointerMove)
      // dispose materials/geometries
      try {
        // dispose group children materials/geometries
        group.traverse((obj) => {
          const m = (obj as any).material
          const g = (obj as any).geometry
          if (m && typeof m.dispose === 'function') m.dispose()
          if (g && typeof g.dispose === 'function') g.dispose()
        })
        if (liquidMat) liquidMat.dispose()
        if (liquidGeo && typeof (liquidGeo as any).dispose === 'function') (liquidGeo as any).dispose()
      } catch (e) {
        // ignore
      }
      renderer.dispose()
    }
  }, [])

  return (
    <div ref={containerRef} className="w-full h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-800 to-slate-900" />
  )
}
