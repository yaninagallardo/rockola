const p = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
export const Cerrar = () => <svg {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
export const Atras = () => <svg {...p}><path d="M15 6l-6 6 6 6" /></svg>
export const Play = () => <svg {...p} width={22} height={22}><path d="M7 4v16l13-8z" /></svg>
export const Flecha = () => <svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
export const Tilde = () => <svg {...p} strokeWidth={2.6}><path d="M5 12l5 5 9-10" /></svg>
export const Cruz = () => <svg {...p} strokeWidth={2.4}><path d="M6 6l12 12M18 6L6 18" /></svg>
export const Afuera = () => <svg {...p}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
export const Revancha = () => <svg {...p} width={22} height={22}><path d="M4 12a8 8 0 1 0 3-6.2" /><path d="M4 4v5h5" /></svg>
export const Ojo = ({ abierto }: { abierto: boolean }) =>
  abierto ? (
    <svg {...p} width={22} height={22}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
  ) : (
    <svg {...p} width={22} height={22}><path d="M3 3l18 18" /><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.7 17.7 0 0 1-3.2 4.2M6.6 6.6A17.6 17.6 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
  )
export const Disco = ({ tam = 46 }: { tam?: number }) => (
  <svg width={tam} height={tam} viewBox="0 0 52 52" aria-hidden>
    <circle cx="26" cy="26" r="24" fill="none" stroke="#3d3060" strokeWidth="1.5" />
    <circle cx="26" cy="26" r="16" fill="none" stroke="#3d3060" strokeWidth="1.5" />
    <circle cx="26" cy="26" r="9" fill="#ff7a59" />
    <circle cx="26" cy="26" r="2" fill="#0f0a1c" />
  </svg>
)
