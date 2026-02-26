// Minimal ambient declarations for react-three-fiber JSX intrinsic elements
// This file helps TypeScript recognize common r3f elements used in the project.
// Add more elements as needed.

 
// Minimal ambient declarations for react-three-fiber JSX intrinsic elements
// This file helps TypeScript recognize common r3f elements used in the project.
// Add more elements as needed.

declare global {
  namespace JSX {
    interface IntrinsicElements {
      // groups and basic three elements
      group: any
      mesh: any
      perspectiveCamera: any
      orthographicCamera: any

      // lights
      ambientLight: any
      directionalLight: any
      pointLight: any
      spotLight: any

      // geometries
      boxGeometry: any
      torusGeometry: any
      planeGeometry: any
      sphereGeometry: any

      // materials
      meshStandardMaterial: any
      meshPhongMaterial: any
      meshBasicMaterial: any

      // helpers (drei etc.)
      meshPhysicalMaterial: any
      line: any
      lineBasicMaterial: any
      bufferGeometry: any
      // fallback for any other r3f elements
      [elemName: string]: any
    }
  }
}

export {}
