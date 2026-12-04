export default function AuthField({
  label,
  name,
  type = 'text',
  placeholder,
  register,
  rules,
  error,
  autoComplete,
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[11px] font-bold text-[#555950]">{label}</span>
      <input
        className={`h-11 w-full rounded-xl border bg-white/75 px-3 text-xs text-[#242820] outline-none placeholder:text-[#b3b4ad] focus:border-[#9aaf98] focus:ring-4 focus:ring-[#728f6f]/10 ${error ? 'border-[#c97b70]' : 'border-[#242820]/10'}`}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        {...register(name, rules)}
        aria-invalid={Boolean(error)}
      />
      {error && <span className="text-[10px] text-[#ad5146]">{error.message}</span>}
    </label>
  )
}
