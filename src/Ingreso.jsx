import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from './supabaseClient' // la conexión a Supabase
import mar from './assets/mar.jpg'

function Ingreso() {
  const navigate = useNavigate() // para mandar al usuario a otra página por código

  // --- datos del formulario ---
  const [modo, setModo] = useState('login')   // 'login' = ingresar | 'registro' = crear cuenta
  const [nombre, setNombre] = useState('')     // solo se usa al crear cuenta
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // --- estados de la interacción ---
  const [cargando, setCargando] = useState(false) // true mientras esperamos a Supabase
  const [error, setError] = useState('')          // mensaje si algo falla
  const [mensaje, setMensaje] = useState('')      // mensaje de éxito / aviso

  // --- se ejecuta al enviar el formulario ---
  async function manejarEnvio(e) {
    e.preventDefault()  // evita que el navegador recargue la página
    setError('')
    setMensaje('')
    setCargando(true)   // activa el estado "procesando"

    if (modo === 'login') {
      // intenta iniciar sesión
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        setError('No se pudo ingresar: ' + error.message) // muestra el motivo real que devuelve Supabase
      } else {
        navigate('/') // si entra bien, al inicio
      }
    } else {
      // crea una cuenta nueva
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nombre } }, // guarda el nombre junto al usuario
      })
      if (error) {
        setError('No se pudo crear la cuenta. Puede que el email ya esté registrado.')
      } else {
        setMensaje('Cuenta creada. Revisá tu correo para confirmarla antes de ingresar.')
      }
    }

    setCargando(false) // termina el estado "procesando"
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* fondo marino + velo + textura (igual que el home) */}
      <div className="absolute inset-0 z-0 scale-110 bg-cover bg-center blur-[26px] brightness-90" style={{ backgroundImage: `url(${mar})` }} />
      <div className="absolute inset-0 z-[1] bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${mar})` }} />
      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: 'linear-gradient(180deg, rgba(240,240,240,0.35) 0%, rgba(240,240,240,0.2) 45%, rgba(240,240,240,0.4) 100%)' }} />
      <div className="noise pointer-events-none absolute inset-0 z-[1]" />
      <div className="pointer-events-none absolute inset-[14px] z-[3] border-[3px] border-[#111111]">
        <div className="absolute inset-[5px] border-[1.5px] border-[#111111]" />
      </div>

      <div className="relative z-[4] flex min-h-screen flex-col items-center justify-center px-6 text-[#111111]">
        {/* logo: vuelve al inicio */}
        <Link to="/" className="mb-8 font-['Cormorant_Garamond'] text-[48px] font-semibold uppercase tracking-[6px]">zodiaco</Link>

        <div className="w-full max-w-[440px] border-2 border-[#111111] bg-white/55 p-8 backdrop-blur-sm">
          {/* botones para alternar entre Ingresar y Crear cuenta (ahora más grandes) */}
          <div className="mb-6 flex gap-2">
            <button onClick={() => setModo('login')} className={`flex-1 py-3 font-['Inter'] text-[14px] font-semibold uppercase tracking-[2px] transition ${modo === 'login' ? 'bg-[#111111] text-[#e7e4da]' : 'border border-[#111111]'}`}>Ingresar</button>
            <button onClick={() => setModo('registro')} className={`flex-1 py-3 font-['Inter'] text-[14px] font-semibold uppercase tracking-[2px] transition ${modo === 'registro' ? 'bg-[#111111] text-[#e7e4da]' : 'border border-[#111111]'}`}>Crear cuenta</button>
          </div>

          <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
            {/* el campo nombre solo aparece en registro */}
            {modo === 'registro' && (
              <label className="flex flex-col gap-1">
                <span className="font-['Inter'] text-[13px] font-semibold uppercase tracking-[2px]">Nombre</span>
                <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className="border-2 border-[#111111] bg-white/45 px-4 py-3 font-['Inter'] text-[22px] text-[#111111]" />
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="font-['Inter'] text-[13px] font-semibold uppercase tracking-[2px]">Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="border-2 border-[#111111] bg-white/45 px-4 py-3 font-['Inter'] text-[22px] text-[#111111]" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-['Inter'] text-[16px] font-semibold uppercase tracking-[2px]">Contraseña</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6} // el navegador no deja enviar con menos de 6 caracteres
                className="border-2 border-[#111111] bg-white/45 px-4 py-3 font-['Inter'] text-[22px] text-[#111111]"
              />
              {/* aviso del mínimo, solo aparece al crear cuenta */}
              {modo === 'registro' && (
                <span className="font-['Inter'] text-[12px] text-[#555]">Mínimo 6 caracteres</span>
              )}
            </label>

            {/* el botón se deshabilita mientras procesa y cambia su texto */}
            <button type="submit" disabled={cargando} className="mt-2 bg-[#111111] py-3 font-['Inter'] text-[14px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black disabled:opacity-60">
              {cargando ? 'Procesando...' : modo === 'login' ? 'Ingresar' : 'Crear cuenta'}
            </button>
          </form>

          {/* mensajes de error o aviso */}
          {error && <p className="mt-4 font-['EB_Garamond'] text-[15px] text-red-700">{error}</p>}
          {mensaje && <p className="mt-4 font-['EB_Garamond'] text-[15px] text-[#111111]">{mensaje}</p>}

          <Link to="/" className="mt-5 block text-center font-['Inter'] text-[13px] uppercase tracking-[2px] underline">Volver al inicio</Link>
        </div>
      </div>
    </div>
  )
}

export default Ingreso