import { useMemo, useRef, useEffect } from 'react'
import mar from './assets/mar.jpg'

const GLIFOS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'].map((g) => g + '\uFE0E')

function App() {
  const wheelRef = useRef(null)
  const rotRef = useRef(null)
  const starRefs = useRef([])
  const cx = 200, cy = 200

  const radios = useMemo(() =>
    Array.from({ length: 12 }, (_, i) => {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2
      return {
        x1: cx + Math.cos(ang) * 120, y1: cy + Math.sin(ang) * 120,
        x2: cx + Math.cos(ang) * 150, y2: cy + Math.sin(ang) * 150,
      }
    }), [])

  const glifosPos = useMemo(() =>
    GLIFOS.map((g, i) => {
      const ga = ((i + 0.5) / 12) * Math.PI * 2 - Math.PI / 2
      return { g, x: cx + Math.cos(ga) * 135, y: cy + Math.sin(ga) * 135 + 7 }
    }), [])

  const estrellas = useMemo(() =>
    Array.from({ length: 22 }, () => {
      const r = Math.random() * 55, a = Math.random() * Math.PI * 2
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, rr: Math.random() * 1.8 + 1 }
    }), [])

  useEffect(() => {
    const svg = wheelRef.current
    if (!svg) return
    const onMove = (e) => {
      const rect = svg.getBoundingClientRect()
      const mx = ((e.clientX - rect.left) / rect.width) * 400
      const my = ((e.clientY - rect.top) / rect.height) * 400
      estrellas.forEach((s, i) => {
        const el = starRefs.current[i]; if (!el) return
        const dx = s.x - mx, dy = s.y - my, d = Math.hypot(dx, dy)
        const f = Math.max(0, (70 - d) / 70) * 10
        el.setAttribute('cx', s.x + (dx / (d || 1)) * f)
        el.setAttribute('cy', s.y + (dy / (d || 1)) * f)
      })
      const rot = ((e.clientX - rect.left) / rect.width - 0.5) * 8
      if (rotRef.current) {
        rotRef.current.style.transformOrigin = '200px 200px'
        rotRef.current.style.transform = `rotate(${rot}deg)`
      }
    }
    const onLeave = () => {
      estrellas.forEach((s, i) => {
        const el = starRefs.current[i]
        if (el) { el.setAttribute('cx', s.x); el.setAttribute('cy', s.y) }
      })
      if (rotRef.current) rotRef.current.style.transform = 'rotate(0deg)'
    }
    svg.addEventListener('mousemove', onMove)
    svg.addEventListener('mouseleave', onLeave)
    return () => {
      svg.removeEventListener('mousemove', onMove)
      svg.removeEventListener('mouseleave', onLeave)
    }
  }, [estrellas])

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 z-0 scale-110 bg-cover bg-center blur-[26px] brightness-90" style={{ backgroundImage: `url(${mar})` }} />
      <div className="absolute inset-0 z-[1] bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${mar})` }} />
      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: 'linear-gradient(180deg, rgba(240,240,240,0.28) 0%, rgba(240,240,240,0.14) 45%, rgba(240,240,240,0.30) 100%)' }} />
      <div className="noise pointer-events-none absolute inset-0 z-[1]" />

      <div className="pointer-events-none absolute inset-[14px] z-[3] border-[3px] border-[#111111]">
        <div className="absolute inset-[5px] border-[1.5px] border-[#111111]" />
      </div>

      <div className="relative z-[4] flex min-h-screen flex-col px-6 pt-10 pb-14 text-[#111111] md:px-20">
        <div className="flex items-center justify-center gap-4 text-base font-bold tracking-[6px]">
          <span>✦</span><span>★ ★ ★</span><span>✦</span>
        </div>

      
        <nav className="mt-2 flex items-center justify-end gap-3 font-['Inter'] uppercase tracking-[2px]">
          <span className="cursor-pointer rounded-full border border-[#111111] px-5 py-2 text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Inicio</span>
          <span className="cursor-pointer rounded-full border border-[#111111] px-5 py-2 text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Signos</span>
          <span className="cursor-pointer rounded-full border border-[#111111] px-5 py-2 text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Diario</span>
          <span className="cursor-pointer rounded-full border border-[#111111] px-5 py-2 text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Ingresar</span>
        </nav>
        

        <div className="relative mt-6 mb-1 flex justify-center">
          <div className="absolute left-0 top-[38%] hidden rotate-180 font-['Inter'] text-[11px] font-semibold tracking-[3px] [writing-mode:vertical-rl] md:block">45°04'03.7"N</div>
          <svg ref={wheelRef} viewBox="0 0 400 400" className="w-[min(320px,66vw)] overflow-visible">
            <g ref={rotRef} className="transition-transform duration-300">
              <circle cx="200" cy="200" r="150" fill="none" stroke="#111111" strokeWidth="2.5" />
              <circle cx="200" cy="200" r="120" fill="none" stroke="#111111" strokeWidth="2" />
              <circle cx="200" cy="200" r="60" fill="none" stroke="#111111" strokeWidth="2" />
              <circle cx="200" cy="200" r="3" fill="none" stroke="#111111" strokeWidth="1" />
              {radios.map((r, i) => (<line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#111111" strokeWidth="2" />))}
              {glifosPos.map((p, i) => (<text key={i} x={p.x} y={p.y} textAnchor="middle" fontSize="20" fill="#111111" fontFamily="EB Garamond" fontWeight="600">{p.g}</text>))}
              {estrellas.map((s, i) => (<circle key={i} ref={(el) => (starRefs.current[i] = el)} cx={s.x} cy={s.y} r={s.rr} fill="#111111" />))}
            </g>
          </svg>
          <div className="absolute right-0 top-[38%] hidden font-['Inter'] text-[11px] font-semibold tracking-[3px] [writing-mode:vertical-rl] md:block">07°40'57.4"E</div>
        </div>

        <h1 className="mt-2 text-center font-['Cormorant_Garamond'] font-semibold uppercase leading-[0.8] tracking-[8px]" style={{ fontSize: 'clamp(56px,13vw,150px)' }}>zodiaco</h1>

        <div className="mt-5 flex flex-wrap justify-center gap-2 text-[26px] md:gap-[18px]">
          {GLIFOS.map((g, i) => (<span key={i} className="cursor-pointer transition hover:-translate-y-0.5 hover:opacity-50">{g}</span>))}
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="mt-7 flex justify-center gap-[10px]">
          <input type="date" aria-label="fecha de nacimiento" className="border-2 border-[#111111] bg-white/45 px-[18px] py-3 font-['EB_Garamond'] text-[15px] font-medium text-[#111111]" />
          <button type="submit" className="bg-[#111111] px-7 py-[13px] font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black">ver mi signo</button>
        </form>
      </div>
    </div>
  )
}

export default App