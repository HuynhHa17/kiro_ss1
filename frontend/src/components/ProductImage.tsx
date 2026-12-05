import { useState } from 'react'
import { imageUrl } from '../api/client'

/** Shows the product photo, or a neutral tile when there is none or it fails to load. */
export default function ProductImage({ photo, alt }: { photo?: string | null; alt: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const src = imageUrl(photo)
  if (!src || failedSrc === src) return <div className="thumb-fallback">No photo</div>
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} />
}
