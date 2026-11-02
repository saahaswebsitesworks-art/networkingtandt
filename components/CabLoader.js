// Loading state for the cab list: a small car driving along a road, with
// skeleton cards underneath that mirror the real VehicleCard layout so the
// page doesn't jump when the cabs arrive. Pure CSS/SVG — no extra JS.

function Car() {
  return (
    <svg viewBox="0 0 120 52" className="h-12 w-28" aria-hidden="true">
      {/* body */}
      <path
        d="M10 34 C10 28 14 26 20 25 L34 23 L46 12 C48 10 51 9 54 9 L78 9 C82 9 85 10 87 13 L96 23 L106 25 C111 26 114 29 114 34 L114 38 C114 40 112 41 110 41 L12 41 C10 41 10 40 10 38 Z"
        fill="#0B84C4"
      />
      {/* windows */}
      <path d="M50 14 C51 13 52 12.5 54 12.5 L64 12.5 L64 23 L41 23 Z" fill="#D7EEFA" />
      <path d="M68 12.5 L78 12.5 C80 12.5 82 13 83 14.5 L91 23 L68 23 Z" fill="#D7EEFA" />
      {/* stripe + lights */}
      <rect x="16" y="30" width="92" height="2.5" rx="1.25" fill="#ffffff" opacity="0.35" />
      <rect x="108" y="28" width="6" height="4" rx="2" fill="#FFD27A" />
      <rect x="10" y="29" width="4" height="4" rx="2" fill="#FF7A30" />
      {/* wheels */}
      <g className="cab-wheel" style={{ transformOrigin: '32px 41px' }}>
        <circle cx="32" cy="41" r="8" fill="#0B1F2A" />
        <circle cx="32" cy="41" r="3.2" fill="#C9D6DE" />
        <rect x="31" y="34.5" width="2" height="13" fill="#0B1F2A" opacity="0.5" />
      </g>
      <g className="cab-wheel" style={{ transformOrigin: '92px 41px' }}>
        <circle cx="92" cy="41" r="8" fill="#0B1F2A" />
        <circle cx="92" cy="41" r="3.2" fill="#C9D6DE" />
        <rect x="91" y="34.5" width="2" height="13" fill="#0B1F2A" opacity="0.5" />
      </g>
    </svg>
  );
}

function SkeletonCard({ delay }) {
  return (
    <div
      className="flex flex-col gap-4 rounded-2xl border border-black/5 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex flex-1 gap-4">
        <div className="skeleton h-20 w-28 shrink-0 rounded-2xl sm:h-24 sm:w-32" />
        <div className="flex-1 space-y-2.5 py-1">
          <div className="skeleton h-5 w-40 rounded-md" />
          <div className="skeleton h-3.5 w-56 max-w-full rounded-md" />
          <div className="flex gap-2 pt-1">
            <div className="skeleton h-6 w-16 rounded-full" />
            <div className="skeleton h-6 w-16 rounded-full" />
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
        <div className="skeleton h-7 w-24 rounded-md" />
        <div className="skeleton h-10 w-32 rounded-full" />
      </div>
    </div>
  );
}

export default function CabLoader({ label = 'Finding the best cabs for your trip' }) {
  return (
    <div role="status" aria-live="polite">
      <div className="mb-8 overflow-hidden rounded-2xl border border-black/5 bg-white px-5 pb-5 pt-6 shadow-sm">
        <div className="relative h-16 overflow-hidden">
          {/* skyline dots / horizon */}
          <div className="absolute inset-x-0 bottom-3 h-px bg-black/5" />
          <div className="cab-drive absolute bottom-[10px] left-0">
            <div className="cab-bounce">
              <Car />
            </div>
          </div>
          {/* road */}
          <div className="absolute inset-x-0 bottom-0 h-2.5 overflow-hidden rounded-full bg-asphalt/90">
            <div className="cab-road absolute inset-y-0 left-0 top-1/2 h-[2px] w-[200%] -translate-y-1/2" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-asphalt/70">
          <span>{label}</span>
          <span className="cab-dots inline-flex gap-0.5" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {[0, 1, 2].map((i) => (
          <SkeletonCard key={i} delay={i * 120} />
        ))}
      </div>
    </div>
  );
}
