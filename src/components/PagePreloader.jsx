export default function PagePreloader({ label = 'Memuat halaman...', fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`grid place-items-center px-4 ${
        fullScreen
          ? 'fixed inset-0 z-[100] min-h-svh bg-[#f3efe4]/90 backdrop-blur-sm'
          : 'min-h-[60svh]'
      }`}
    >
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-baseline gap-1">
          <span className="font-display text-2xl font-bold tracking-tight text-[#10251f]">
            CariKerja
          </span>
          <span className="text-2xl font-bold text-[#e8623a]">.</span>
        </div>

        <div aria-hidden="true" className="h-1 w-40 overflow-hidden rounded-full bg-[#e3ddcf]">
          <div className="page-preloader-bar h-full w-1/2 rounded-full bg-[#e8623a]" />
        </div>

        <p className="text-xs font-medium tracking-wide text-[#4b5b55]">{label}</p>
      </div>
    </div>
  )
}
