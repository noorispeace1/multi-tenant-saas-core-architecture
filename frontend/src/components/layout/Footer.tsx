import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <div>
                <div className="text-sm font-bold text-white">Softlligence Cloud</div>
                <div className="text-[11px] text-slate-400">Multi-Tenant SaaS Platform</div>
              </div>
            </div>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-400">
              Production-grade multi-tenant core platform featuring strict query-level tenant
              isolation, dynamic subscription plan feature gating, JWT RBAC, and Google OAuth 2.0
              authentication.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {['Node.js', 'Express.js', 'Prisma ORM', 'Next.js', 'JWT + OAuth 2.0'].map((tech) => (
                <span
                  key={tech}
                  className="rounded-md bg-slate-900 px-2 py-1 text-[10px] font-medium text-slate-300 ring-1 ring-slate-800"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/organization" className="transition hover:text-white">
                  Organization
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="transition hover:text-white">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition hover:text-white">
                  Super Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Security & Account */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Account</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/login" className="transition hover:text-white">
                  Sign In / Switch Tenant
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition hover:text-white">
                  Create Organization
                </Link>
              </li>
              <li className="flex items-center gap-1.5 pt-1 text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Strict Tenant Isolation Active</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>© 2026 Softlligence Technologies — Multi-Tenant SaaS Core.</p>
          <p>Built with strict tenant scoping & dynamic plan-based feature gating.</p>
        </div>
      </div>
    </footer>
  );
}
