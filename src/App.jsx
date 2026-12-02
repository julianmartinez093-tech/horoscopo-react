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
  const [mostrar, setMostrar] = useState(false)  // datos que el usuario escribe en el formulario
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [lugar, setLugar] = useState('')
  // texto de la carta que devuelve la función + si está cargando
  const [secciones, setSecciones] = useState([])   // los 3 capítulos de la carta
  const [indice, setIndice] = useState(0)          // capítulo que se está viendo
  const [cargando, setCargando] = useState(false)
  const [aviso, setAviso] = useState('')   // mensaje cuando falta completar algo
    // --- Datos extra y buscador de ciudad ---
  const hoy = new Date().toISOString().split('T')[0]   // fecha de hoy, para topar el calendario
  const [sexo, setSexo] = useState('')  // sexo del usuario
  const [coords, setCoords] = useState(null)           // coordenadas de la ciudad elegida {lat, lon}
  const [sugerencias, setSugerencias] = useState([])   // resultados del buscador
  const omitirBusqueda = useRef(false)                 // evita re-buscar justo después de elegir

  // Cada vez que cambia el texto del lugar, buscamos ciudades (con un pequeño retraso)
  useEffect(() => {
    if (omitirBusqueda.current) { omitirBusqueda.current = false; return }
    if (lugar.trim().length < 3) { setSugerencias([]); return }   // muy poco texto: no buscamos
    // esperamos 400ms desde la última tecla antes de consultar (debounce)
    const id = setTimeout(async () => {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(lugar)}`
      const res = await fetch(url)
      const data = await res.json()
      setSugerencias(data)
    }, 400)
    return () => clearTimeout(id)   // si sigue tecleando, cancelamos la búsqueda anterior
  }, [lugar])

  // Cuando el usuario elige una ciudad de la lista
  function elegirCiudad(s) {
    omitirBusqueda.current = true           // para que no dispare otra búsqueda
    setLugar(s.display_name)                // ponemos el nombre completo en el campo
    setCoords({ lat: s.lat, lon: s.lon })   // guardamos las coordenadas exactas
    setSugerencias([])                      // cerramos la lista
  }

    async function pedirCarta(e) {
    e.preventDefault()
    setAviso('')

    if (!fecha) { setAviso('Completá tu fecha de nacimiento'); return }
    if (fecha > hoy) { setAviso('La fecha de nacimiento no puede ser futura'); return }
    if (fecha < '1900-01-01') { setAviso('Ingresá una fecha de nacimiento válida'); return }
    if (!hora) { setAviso('Completá tu hora de nacimiento'); return }
    if (!sexo) { setAviso('Elegí una opción en Sexo'); return }
    if (!coords) { setAviso('Elegí tu ciudad de la lista que aparece al escribirla'); return }

    setMostrar(true)
    if (!sesion) return

    setCargando(true)
    setSecciones([])
    setIndice(0)
    const { data, error } = await supabase.functions.invoke('carta', {
      body: { fecha, hora, lugar, sexo, lat: coords.lat, lon: coords.lon },
    })
    setCargando(false)

    if (error || !data?.secciones?.length) {
      console.log('ERROR CARTA:', error, data)
      setAviso('No se pudo generar la carta. Probá de nuevo en un momento.')
      return
    }
    setSecciones(data.secciones)   // guardamos los capítulos
  }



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
      <div className="flex items-center justify-center gap-5 text-[22px]">
          <span>☾</span><span>☽</span><span>☾</span>
        </div>

      
                <nav className="mt-2 flex flex-wrap items-center justify-center gap-2 font-['Inter'] uppercase tracking-[2px] md:justify-end md:gap-3">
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

                <h1 className="mt-2 text-center font-['Cormorant_Garamond'] font-semibold uppercase leading-[0.8] tracking-[4px] md:tracking-[8px]" style={{ fontSize: 'clamp(56px,13vw,150px)' }}>zodiaco</h1>

        <div className="mt-5 flex flex-wrap justify-center gap-2 text-[26px] md:gap-[18px]">
          {GLIFOS.map((g, i) => (<span key={i} className="cursor-pointer transition hover:-translate-y-0.5 hover:opacity-50">{g}</span>))}
        </div>

        {sesion ? (
        <>
        <form onSubmit={pedirCarta} className="mt-8 flex w-full max-w-[440px] flex-col items-stretch gap-5 self-center">
            <label className="flex flex-col gap-2 text-left">
              <span className="font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111]">Fecha de nacimiento</span>
              <input type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-full border-2 border-[#111111] bg-white/45 px-5 py-4 font-['EB_Garamond'] text-[22px] font-medium text-[#111111]" />
            </label>

            <label className="flex flex-col gap-2 text-left">
              <span className="font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111]">Hora</span>
              <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="w-full border-2 border-[#111111] bg-white/45 px-5 py-4 font-['EB_Garamond'] text-[22px] font-medium text-[#111111]" />
            </label>

            <label className="flex flex-col gap-2 text-left">
              <span className="font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111]">Sexo</span>
              <select value={sexo} onChange={(e) => setSexo(e.target.value)} className="w-full border-2 border-[#111111] bg-white/45 px-5 py-4 font-['EB_Garamond'] text-[22px] font-medium text-[#111111]">
                <option value="" disabled>Seleccioná una opción</option>
                <option value="mujer">Mujer</option>
                <option value="hombre">Hombre</option>
                <option value="no_especifico">No me identifico con ningún género</option>
              </select>
            </label>

            <label className="relative flex flex-col gap-2 text-left">
              <span className="font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111]">Lugar de nacimiento</span>
              <input type="text" value={lugar} onChange={(e) => { setLugar(e.target.value); setCoords(null) }} placeholder="Escribí tu ciudad" className="w-full border-2 border-[#111111] bg-white/45 px-5 py-4 font-['EB_Garamond'] text-[22px] font-medium text-[#111111] placeholder:text-[#111111]/40" />
              {/* lista de ciudades del buscador, ahora más legible */}
              {sugerencias.length > 0 && (
                   <ul className="mt-1 max-h-72 w-full overflow-auto border-2 border-[#111111] bg-[#f3f1ea]">
                  {sugerencias.map((s) => (
                    <li key={s.place_id} onClick={() => elegirCiudad(s)} className="cursor-pointer border-b border-[#111111]/20 px-4 py-3 font-['EB_Garamond'] text-[17px] text-[#111111] hover:bg-[#111111] hover:text-[#f3f1ea]">
                      {s.display_name}
                    </li>
                  ))}
                </ul>
              )}
            </label>

            <button type="submit" className="mt-2 w-full bg-[#111111] px-7 py-4 font-['Inter'] text-[13px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black">ver mi carta</button>
          </form>

          {aviso && (
            <div className="mt-2 w-full max-w-[440px] self-center border-2 border-[#111111] bg-[#e7e4da]/70 px-5 py-3 text-center font-['Inter'] text-[13px] font-semibold uppercase tracking-[1px] text-[#111111]">
              {aviso}
            </div>
          )}

                    </>
          ) : (
            <div className="mt-8 flex w-full max-w-[480px] flex-col items-center gap-6 self-center text-center">
              <p className="font-['EB_Garamond'] text-[24px] leading-relaxed text-[#111111]">
                Conocé tu carta natal: el mapa del cielo en el instante exacto de tu nacimiento, calculado con las posiciones reales de los astros y leído en capítulos.
              </p>
              <Link to="/ingreso" className="bg-[#111111] px-7 py-[13px] font-['Inter'] text-[13px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black">
                Crear mi carta
              </Link>
            </div>
          )}

                  {mostrar && (
          <div ref={resultadoRef} className="mt-8 w-full max-w-[620px] self-center text-left">
            {sesion ? (
              cargando ? (
                <p className="font-['EB_Garamond'] text-[24px] text-[#111111]">Generando tu carta…</p>
              ) : secciones.length > 0 ? (
                <div>
                  {/* la "página" del capítulo actual */}
                  <div className="relative overflow-hidden border-2 border-[#111111]">
                    <img src={mar} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-[#e7e4da]/85" />
                    <div className="relative max-h-[58vh] overflow-y-auto p-5 md:p-8">
                      <div className="font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111]">
                        Capítulo {indice + 1} de {secciones.length}
                      </div>
                      <h3 className="mt-2 font-['Cormorant_Garamond'] text-[24px] leading-tight text-[#111111] md:text-[32px]">
                        {secciones[indice].titulo}
                      </h3>
                      <p className="mt-4 whitespace-pre-line font-['EB_Garamond'] text-[19px] leading-relaxed text-[#111111] md:text-[22px]">
                        {secciones[indice].cuerpo}
                      </p>
                    </div>
                  </div>

                  {/* navegación entre capítulos */}
                  <div className="mt-4 flex items-center justify-between">
                    <button type="button" onClick={() => setIndice((i) => Math.max(0, i - 1))} disabled={indice === 0}
                      className="border-2 border-[#111111] px-5 py-2 font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111] transition disabled:opacity-25">
                      Anterior
                    </button>
                    <div className="flex gap-2">
                      {secciones.map((_, i) => (
                        <span key={i} className={`h-2 w-2 rounded-full ${i === indice ? 'bg-[#111111]' : 'bg-[#111111]/30'}`} />
                      ))}
                    </div>
                    <button type="button" onClick={() => setIndice((i) => Math.min(secciones.length - 1, i + 1))} disabled={indice === secciones.length - 1}
                      className="border-2 border-[#111111] px-5 py-2 font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111] transition disabled:opacity-25">
                      Siguiente
                    </button>
                  </div>
                </div>
              ) : null
            ) : (
              // sin sesión: adelanto + candado para ingresar
              <div className="border-2 border-[#111111] bg-white/45 p-8 backdrop-blur-sm">
                <div className="font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#111111]">Adelanto de tu carta</div>
                <p className="mt-4 font-['EB_Garamond'] text-[24px] leading-relaxed text-[#111111]">
                  Tu carta se arma con las posiciones reales de los astros en tu nacimiento: el Sol, la Luna, el ascendente y los planetas. Ingresá para leerla completa, dividida en capítulos.
                </p>
                <Link to="/ingreso" className="mt-5 inline-block bg-[#111111] px-6 py-3 font-['Inter'] text-[13px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black">Ingresar para ver más</Link>
              </div>
            )}
          </div>
        )}

          
 
      </div>
    </div>
  )
}

export default App