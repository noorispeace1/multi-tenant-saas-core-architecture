import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo';

interface AuthBrandPanelProps {
  mode?: 'login' | 'register';
}

export function AuthBrandPanel({ mode: _mode }: AuthBrandPanelProps) {
  return (
    <div className="relative hidden overflow-hidden bg-slate-950 lg:block">
      {/* Full-Bleed Multinational Enterprise Headquarters Photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/company-hq.jpg"
        alt="Softlligence Global Enterprise Headquarters"
        className="h-full w-full object-cover object-center"
      />

      {/* Subtle Editorial Vignette for Brand Legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/70" />

      {/* Minimal Top-Left Brand Mark */}
      <div className="absolute left-8 top-8 z-10">
        <Link href="/" className="group inline-flex items-center gap-3">
          <BrandLogo size="md" className="transition group-hover:scale-105" />
          <div>
            <div className="text-sm font-bold tracking-tight text-white drop-shadow-xs">
              Softlligence
            </div>
            <div className="text-[11px] font-medium text-slate-200/85">Global Enterprise Cloud</div>
          </div>
        </Link>
      </div>

      {/* Minimal Bottom Caption */}
      <div className="absolute bottom-8 left-8 right-8 z-10 flex items-center justify-between text-xs text-slate-200/80">
        <span className="font-medium tracking-wide">Global Cloud · Enterprise Solutions</span>
        <span>© 2026 Softlligence</span>
      </div>
    </div>
  );
}
