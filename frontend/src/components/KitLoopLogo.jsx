export function KitLoopLogo({ size = 36, showText = true, light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="11" fill={light ? '#16355C' : '#0F2744'} />
        {/* Circular reuse loop with arrow */}
        <path
          d="M27.8 15.2A9.2 9.2 0 0 0 11.4 17.5"
          stroke="#0E9488"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M28.6 10.6V15.8H23.4"
          stroke="#F59E0B"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12.2 24.8A9.2 9.2 0 0 0 28.6 22.5"
          stroke="#F59E0B"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M11.4 29.4V24.2H16.6"
          stroke="#0E9488"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={`text-lg font-extrabold tracking-tight ${
              light ? 'text-white' : 'text-navy-900'
            }`}
          >
            KIT<span className="text-teal-600">LOOP</span>
          </span>
          <span
            className={`text-[10px] font-semibold tracking-wider uppercase ${
              light ? 'text-teal-200' : 'text-slate-500'
            }`}
          >
            Campus Reuse
          </span>
        </span>
      )}
    </span>
  );
}
