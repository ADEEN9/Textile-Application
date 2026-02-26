/// <reference types="@react-three/fiber" />

// Ensure react-three-fiber types are loaded and then augment JSX IntrinsicElements
declare global {
  namespace JSX {
    interface IntrinsicElements {
      // permissive fallback to accept r3f elements
      [elemName: string]: any
    }
  }
}

export {}
