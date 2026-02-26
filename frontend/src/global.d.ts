/* eslint-disable @typescript-eslint/no-unused-vars */
// Broad JSX fallback to allow non-React intrinsic elements used by react-three-fiber
// This is intentionally permissive to unblock builds; we can refine later.
declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any
  }
}

export {}
