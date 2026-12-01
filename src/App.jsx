import { useMemo, useRef, useEffect, useState  } from 'react'
import { Link } from 'react-router-dom'
import mar from './assets/mar.jpg'
import { supabase } from './supabaseClient' // la conexión a Supabase


const GLIFOS = ['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓'].map((g) => g + '\uFE0E')

function App() {
  const wheelRef = useRef(null)
  const rotRef = useRef(null)
  const starRefs = useRef([])
  const cx = 200, cy = 200
  const [mostrar, setMostrar] = useState(false)
  const resultadoRef = useRef(null)

    // --- sesión del usuario ---
  const [sesion, setSesion] = useState(null) // guarda la sesión activa, o null si no hay nadie logueado

  useEffect(() => {
    // al cargar la página, pregunta si ya hay una sesión abierta
    supabase.auth.getSession().then(({ data }) => setSesion(data.session))
    // queda escuchando cambios (cuando alguien entra o sale)
    const { data: sub } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSesion(nuevaSesion)
    })
    // al desmontar el componente, corta esa escucha para no dejar basura
    return () => sub.subscription.unsubscribe()
  }, [])

  // cierra la sesión del usuario
  async function cerrarSesion() {
    await supabase.auth.signOut()
  }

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

  useEffect(() => {
    if (mostrar && resultadoRef.current) {
      resultadoRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [mostrar])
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
          <span className="cursor-pointer rounded-full border border-[#111111] bg-[#e7e4da]/40 px-5 py-2 backdrop-blur-sm text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Inicio</span>
          <span className="cursor-pointer rounded-full border border-[#111111] bg-[#e7e4da]/40 px-5 py-2 backdrop-blur-sm text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Signos</span>
          <span className="cursor-pointer rounded-full border border-[#111111] bg-[#e7e4da]/40 px-5 py-2 backdrop-blur-sm text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Diario</span>
                    {sesion ? (
            // si hay sesión: botón para cerrar sesión
            <button onClick={cerrarSesion} className="cursor-pointer rounded-full border border-[#111111] bg-[#e7e4da]/40 px-5 py-2 backdrop-blur-sm text-[15px] font-semibold uppercase transition hover:bg-[#111111] hover:text-[#e7e4da]">Cerrar sesión</button>
          ) : (
            // si no hay sesión: link a la página de ingreso
            <Link to="/ingreso" className="cursor-pointer rounded-full border border-[#111111] bg-[#e7e4da]/40 px-5 py-2 backdrop-blur-sm text-[15px] font-semibold transition hover:bg-[#111111] hover:text-[#e7e4da]">Ingresar</Link>
          )}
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

          <form onSubmit={(e) => { e.preventDefault(); setMostrar(true) }} className="mt-7 flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-end justify-center gap-3">
            <label className="flex flex-col gap-1 text-left">
              <span className="font-['Inter'] text-[10px] font-semibold uppercase tracking-[2px]">Fecha de nacimiento</span>
              <input type="date" className="border-2 border-[#111111] bg-white/45 px-[18px] py-3 font-['EB_Garamond'] text-[15px] font-medium text-[#111111]" />
            </label>
            <label className="flex flex-col gap-1 text-left">
              <span className="font-['Inter'] text-[10px] font-semibold uppercase tracking-[2px]">Hora</span>
              <input type="time" className="border-2 border-[#111111] bg-white/45 px-[18px] py-3 font-['EB_Garamond'] text-[15px] font-medium text-[#111111]" />
            </label>
          </div>
          <button type="submit" className="bg-[#111111] px-7 py-[13px] font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black">ver mi carta</button>
        </form>
                {mostrar && (
          <div ref={resultadoRef} className="mt-8 w-full max-w-[560px] self-center border-2 border-[#111111] bg-white/45 p-6 text-left backdrop-blur-sm">
            {/* título del adelanto */}
            <div className="font-['Inter'] text-[10px] font-semibold uppercase tracking-[2px] text-[#111111]">Adelanto de tu carta</div>

            {/* parte visible para cualquiera (el adelanto gratis) */}
            <p className="mt-3 font-['EB_Garamond'] text-[17px] leading-relaxed text-[#111111]">
              El Sol en tu signo marca tu esencia y cómo te mostrás al mundo. La Luna al momento de tu nacimiento habla de tu mundo emocional, y el ascendente define la primera impresión que dejás. Estos tres puntos son el corazón de tu carta.
            </p>

            {sesion ? (
              // con sesión: se muestra el resto de la carta, sin bloqueo
              <p className="mt-5 font-['EB_Garamond'] text-[16px] leading-relaxed text-[#111111]">
                Tu ascendente revela el filtro con el que ves la vida. Venus y Marte describen cómo amás y cómo actuás. La casa dominante concentra la energía de este período y marca hacia dónde conviene mover tu atención.
              </p>
            ) : (
              // sin sesión: la parte de abajo queda borrosa, con el candado para ingresar
              <div className="relative mt-5 overflow-hidden border border-[#111111]/40">
                <p className="select-none p-5 font-['EB_Garamond'] text-[16px] leading-relaxed text-[#111111] blur-[5px]">
                  Tu ascendente revela el filtro con el que ves la vida. Venus y Marte describen cómo amás y cómo actuás. La casa dominante concentra la energía de este período y marca hacia dónde conviene mover tu atención.
                </p>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#e7e4da]/40 backdrop-blur-[2px]">
                  <div className="font-['Inter'] text-[11px] font-semibold uppercase tracking-[2px] text-[#111111]">Carta completa</div>
                  <Link to="/ingreso" className="bg-[#111111] px-6 py-3 font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black">Ingresar para ver más</Link>
                </div>
              </div>
            )}
          </div>
        )}
 
      </div>
    </div>
  )
}

export default App