export default function Brand({ light = false }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-[19px] font-extrabold tracking-tight ${light ? 'text-white' : 'text-[#242820]'}`}>
      <span className="grid size-[35px] place-items-center rounded-xl bg-[#435c4b] text-xl text-white shadow-[0_5px_14px_rgba(49,72,58,0.18)]" aria-hidden="true">ن</span>
      <span>نوبت</span>
    </span>
  )
}
