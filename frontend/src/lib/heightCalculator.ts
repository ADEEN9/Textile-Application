// Height-based meter calculations for shirts and pants
// Based on standard tailoring measurements

export function calculateShirtMeters(heightCm: number): number {
  // Standard shirt calculation based on height:
  // Body length: ~height * 0.25 to 0.3
  // Sleeve length: ~height * 0.3 to 0.35
  // Chest/shoulder area: ~height * 0.2 to 0.25
  // Total fabric needed with allowances: approximately height * 0.85 / 100 meters
  
  if (heightCm < 100 || heightCm > 250) return 0
  
  // Base calculation: height in cm converted to meters with tailoring factors
  const baseMeters = (heightCm * 0.85) / 100 // Main body fabric
  const sleeveMeters = (heightCm * 0.35) / 100 // Sleeve fabric
  const allowance = 0.5 // Extra for seams, cuffs, collar
  
  return Math.round((baseMeters + sleeveMeters + allowance) * 10) / 10 // Round to 1 decimal
}

export function calculatePantMeters(heightCm: number): number {
  // Standard pant calculation based on height:
  // Leg length: ~height * 0.45 to 0.5 (inseam + outseam)
  // Waist/hip area: ~height * 0.3 to 0.35
  // Total fabric needed: approximately height * 1.1 / 100 meters
  
  if (heightCm < 100 || heightCm > 250) return 0
  
  // Base calculation: height in cm converted to meters with tailoring factors
  const legMeters = (heightCm * 0.5) / 100 // Leg length fabric
  const waistHipMeters = (heightCm * 0.35) / 100 // Waist/hip area
  const allowance = 0.3 // Extra for seams, pockets, waistband
  
  return Math.round((legMeters + waistHipMeters + allowance) * 10) / 10 // Round to 1 decimal
}

// Height conversions
export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = cm / 2.54
  const feet = Math.floor(totalInches / 12)
  const inches = Math.round(totalInches % 12)
  return { feet, inches }
}

export function feetInchesToCm(feet: number, inches: number): number {
  return Math.round((feet * 12 + inches) * 2.54)
}








