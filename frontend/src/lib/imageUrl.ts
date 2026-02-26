export function getImageUrl(imageUrl: string): string {
  if (!imageUrl) return ''
  // If it's already an absolute URL, return as-is
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl

  // If the stored value is a server-relative path (starts with '/'), map to backend host
  if (imageUrl.startsWith('/')) {
    return `http://localhost:4000${imageUrl}`
  }

  // If value is a bare filename (e.g. 'cotton-fabric-1.jpg'), serve from backend uploads
  return `http://localhost:4000/uploads/${imageUrl}`
}








