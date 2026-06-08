import { useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import Scene from './components/Scene'

const SECTORS = [
  { label: 'Automotive', icon: '🚗' },
  { label: 'Pharma', icon: '💊' },
  { label: 'Cosmetics', icon: '💄' },
  { label: 'Food & Bev', icon: '🫙' },
  { label: 'Electronics', icon: '⚡' },
  { label: 'Textile', icon: '🧵' },
  { label: 'Logistics', icon: '📦' },
  { label: 'Agriculture', icon: '🌿' },
]

const BENEFITS = [
  'New Regulation Adaptation',
  'Seamless Integration',
  'Cost Optimization',
  'Maximum Velocity',
]

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [activeSector, setActiveSector] = useState(0)
  const [theme, setTheme] = useState('light') 
  const lenisRef = useRef(null)
  const snapTimeoutRef = useRef(null)

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  useEffect(() => {
    document.body.setAttribute('data-theme', theme)
  }, [theme])

  // Buttery Smooth Custom Lenis + Snap Logic
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
      wheelMultiplier: 1, // standard wheel feel
    })
    lenisRef.current = lenis

    lenis.on('scroll', ({ scroll, limit, velocity }) => {
      const progress = scroll / limit
      setScrollProgress(progress)

      if (progress > 0.4 && progress < 0.7) {
        const sectorProgress = (progress - 0.4) / 0.3
        const idx = Math.min(
          Math.floor(sectorProgress * SECTORS.length),
          SECTORS.length - 1
        )
        setActiveSector(idx)
      }

      // Magnetic Snapping Logic
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current)
      
      // If we are actively scrolling fast, do not snap
      if (Math.abs(velocity) > 0.5) return
      
      snapTimeoutRef.current = setTimeout(() => {
        // Find nearest section
        const sections = document.querySelectorAll('.snap-section')
        let closestDist = Infinity
        let targetEl = null

        sections.forEach((sec) => {
          const rect = sec.getBoundingClientRect()
          const dist = Math.abs(rect.top)
          if (dist < closestDist) {
            closestDist = dist
            targetEl = sec
          }
        })

        // Snap if we're not exactly there and it's within a reasonable threshold
        if (targetEl && closestDist > 5 && closestDist < window.innerHeight * 0.5) {
          lenis.scrollTo(targetEl, { duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4) })
        }
      }, 150) // wait 150ms after scroll stops
    })

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    return () => {
      lenis.destroy()
      if (snapTimeoutRef.current) clearTimeout(snapTimeoutRef.current)
    }
  }, [])

  return (
    <>
      {/* Fixed 3D Canvas */}
      <div className="canvas-container">
        <Scene scrollProgress={scrollProgress} theme={theme} />
      </div>

      {/* NAV */}
      <nav>
        <div className="nav-logo fade-in-up">
          PURLINA
          <span>MATRIX</span>
        </div>
        <div className="nav-controls fade-in-up">
          <div className="nav-tag">Next Gen — 900+ Sectors</div>
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? '☀ Light' : '☾ Dark'}
          </button>
        </div>
      </nav>

      {/* SCROLL CONTENT wrapper */}
      <div className="scroll-content">

        {/* SECTION 1 — HERO */}
        <div className="hero-section snap-section">
          <div className="hero-eyebrow fade-in-up delay-1">Next Gen Solution — Est. 2024</div>
          <h1 className="hero-title fade-in-up delay-2">
            PURLINA<br />
            <em>MATRIX</em>
          </h1>
          <p className="hero-sub fade-in-up delay-3">
            Liquid-adaptive compliance infrastructure for 900+ industries. Built for speed, precision, and zero friction.
          </p>
          <div className="scroll-hint fade-in-up delay-4">
            <span>SCROLL</span>
            <div className="scroll-line" />
          </div>
        </div>

        {/* SECTION 2 — BENEFITS */}
        <div className="benefits-section snap-section">
          <div className="section-label">// Benefits</div>
          <div className="benefits-grid">
            {BENEFITS.map((b, i) => (
              <div className="benefit-item" key={i}>
                <span className="benefit-num">0{i + 1}</span>
                <span className="benefit-text">{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 3 — SECTORS */}
        <div className="sectors-section snap-section">
          <div className="section-label">// 900+ Sectors</div>
          <h2 className="sectors-headline">
            Adapts to<br />
            <span>Every Industry</span>
          </h2>
          <div className="sectors-track">
            {SECTORS.map((s, i) => (
              <div
                key={i}
                className={`sector-pill ${i === activeSector ? 'active' : ''}`}
              >
                {s.label}
              </div>
            ))}
          </div>
          <div className="sector-icon-display">
            {SECTORS[activeSector].icon}
          </div>
        </div>

        {/* SECTION 4 — GLOBAL */}
        <div className="global-section snap-section">
          <div className="global-label">// Global Reach</div>
          <h2 className="global-headline">
            Quality<br />That<br />Travels
          </h2>
          <div className="stat-row">
            <div className="stat-item">
              <div className="stat-num">900+</div>
              <div className="stat-label">Sectors</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">47</div>
              <div className="stat-label">Countries</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">99.9%</div>
              <div className="stat-label">Uptime</div>
            </div>
          </div>
        </div>

        {/* SECTION 5 — CTA & FOOTER */}
        <div className="cta-section snap-section">
          <div className="cta-content">
            <div className="cta-label">// Get Started</div>
            <h2 className="cta-title">
              BUILD YOUR<br />
              <em>MATRIX</em>
            </h2>
            <div className="search-bar">
              <input
                type="text"
                placeholder="Generate Purlina Matrix..."
              />
              <button className="search-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </button>
            </div>
          </div>
          
          <footer>
            <div className="footer-logo">PURLINA MATRIX</div>
            <div className="footer-copy">© 2026 — Next Generation Compliance</div>
          </footer>
        </div>

      </div>

      {/* Scroll progress indicator */}
      <div style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        height: '4px',
        width: `${scrollProgress * 100}%`,
        background: 'linear-gradient(to right, var(--text-color), var(--text-dim))',
        zIndex: 9998,
        transition: 'width 0.1s linear',
      }} />
    </>
  )
}
