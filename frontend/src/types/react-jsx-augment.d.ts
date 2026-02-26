/// <reference types="@react-three/fiber" />

// Augment React's JSX namespace to accept react-three-fiber intrinsic elements
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      [elemName: string]: any
    }
  }
}

export {}
