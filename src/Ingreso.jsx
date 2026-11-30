import { useState } from 'react'
import { Link } from 'react-router-dom'
import mar from './assets/mar.jpg'

function Ingreso() {
  const [modo, setModo] = useState('login')

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 z-0 scale-110 bg-cover bg-center blur-[26px] brightness-90" style={{ backgroundImage: `url(${mar})` }} />
      <div className="absolute inset-0 z-[1] bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${mar})` }} />
      <div className="pointer-events-none absolute inset-0 z-[1]" style={{ background: 'linear-gradient(180deg, rgba(240,240,240,0.35) 0%, rgba(240,240,240,0.2) 45%, rgba(240,240,240,0.4) 100%)' }} />
      <div className="noise pointer-events-none absolute inset-0 z-[1]" />
      <div className="pointer-events-none absolute inset-[14px] z-[3] border-[3px] border-[#111111]">
        <div className="absolute inset-[5px] border-[1.5px] border-[#111111]" />
      </div>

      <div className="relative z-[4] flex min-h-screen flex-col items-center justify-center px-6 text-[#111111]">
        <Link to="/" className="mb-8 font-['Cormorant_Garamond'] text-[40px] font-semibold uppercase tracking-[6px]">zodiaco</Link>

        <div className="w-full max-w-[420px] border-2 border-[#111111] bg-white/55 p-8 backdrop-blur-sm">
          <div className="mb-6 flex gap-2">
            <button onClick={() => setModo('login')} className={`flex-1 py-2 font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] transition ${modo === 'login' ? 'bg-[#111111] text-[#e7e4da]' : 'border border-[#111111]'}`}>Ingresar</button>
            <button onClick={() => setModo('registro')} className={`flex-1 py-2 font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] transition ${modo === 'registro' ? 'bg-[#111111] text-[#e7e4da]' : 'border border-[#111111]'}`}>Crear cuenta</button>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-4">
            {modo === 'registro' && (
              <label className="flex flex-col gap-1">
                <span className="font-['Inter'] text-[10px] font-semibold uppercase tracking-[2px]">Nombre</span>
                <input type="text" className="border-2 border-[#111111] bg-white/45 px-4 py-3 font-['EB_Garamond'] text-[15px] text-[#111111]" />
              </label>
            )}
            <label className="flex flex-col gap-1">
              <span className="font-['Inter'] text-[10px] font-semibold uppercase tracking-[2px]">Email</span>
              <input type="email" className="border-2 border-[#111111] bg-white/45 px-4 py-3 font-['EB_Garamond'] text-[15px] text-[#111111]" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-['Inter'] text-[10px] font-semibold uppercase tracking-[2px]">Contraseña</span>
              <input type="password" className="border-2 border-[#111111] bg-white/45 px-4 py-3 font-['EB_Garamond'] text-[15px] text-[#111111]" />
            </label>
            <button type="submit" className="mt-2 bg-[#111111] py-3 font-['Inter'] text-[12px] font-semibold uppercase tracking-[2px] text-[#f3f1ea] transition hover:bg-black">
              {modo === 'login' ? 'Ingresar' : 'Crear cuenta'}
            </button>
          </form>

          <Link to="/" className="mt-5 block text-center font-['Inter'] text-[11px] uppercase tracking-[2px] underline">Volver al inicio</Link>
        </div>
      </div>
    </div>
  )
}

export default Ingreso