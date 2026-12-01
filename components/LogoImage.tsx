'use client'

import Image from 'next/image'

export function LogoImage({ src, alt }: { src: string; alt: string }) {
  return <Image src={src} alt={alt} width={48} height={48} unoptimized onError={(event) => { event.currentTarget.style.display = 'none' }} />
}
