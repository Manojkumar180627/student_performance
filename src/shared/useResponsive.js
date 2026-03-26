import { useEffect, useState } from 'react'

const MOBILE = 640
const TABLET = 1024

function getBreakpoint(w) {
  return { isMobile: w < MOBILE, isTablet: w >= MOBILE && w < TABLET, isDesktop: w >= TABLET }
}

export default function useResponsive() {
  const [bp, setBp] = useState(() => getBreakpoint(window.innerWidth))

  useEffect(() => {
    let raf
    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setBp(getBreakpoint(window.innerWidth)))
    }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); cancelAnimationFrame(raf) }
  }, [])

  return bp
}
