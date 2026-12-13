import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { personalInfo } from '../data/portfolioData'

const MotionDiv = motion.div
const MotionSpan = motion.span

function shouldSkipPreloader() {
  if (typeof window === 'undefined') return true
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  const isAutomated = navigator.webdriver === true
  const isCrawler = /bot|googlebot|crawler|spider|bingbot|duckduckbot/i.test(navigator.userAgent || '')
  return Boolean(reducedMotion || isAutomated || isCrawler)
}

export default function Preloader() {
  const [isLoading, setIsLoading] = useState(() => !shouldSkipPreloader())

  useEffect(() => {
    if (!isLoading) return
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 750)

    return () => clearTimeout(timer)
  }, [isLoading])

  return (
    <AnimatePresence>
      {isLoading && (
        <MotionDiv
          key="preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 w-full h-screen bg-[#ff2a2a] z-[100000] flex items-center justify-center overflow-hidden"
        >
          {/* Centered Brand Text with Water Fill Animation */}
          <MotionDiv
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.3 }}
            className="relative text-5xl md:text-7xl font-black tracking-tighter select-none px-6 text-center"
          >
            {/* Background Faint Text */}
            <span className="text-red-900/30">
              {personalInfo.brandName}.
            </span>

            {/* Foreground Water Fill Text */}
            <MotionSpan
              initial={{ clipPath: 'inset(100% 0 0 0)' }}
              animate={{ clipPath: 'inset(0% 0 0 0)' }}
              transition={{ duration: 0.65, ease: 'easeInOut', delay: 0.05 }}
              className="absolute inset-0 text-white px-6 text-center"
            >
              {personalInfo.brandName}
              <span className="text-black">.</span>
            </MotionSpan>
          </MotionDiv>
        </MotionDiv>
      )}
    </AnimatePresence>
  )
}
