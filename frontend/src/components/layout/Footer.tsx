import Link from 'next/link';
import {
  Building2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800/90 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Overview */}
          <div className="sm:col-span-2 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <div>
                <div className="text-sm font-bold tracking-tight text-white">
                  Softlligence Cloud
                </div>
                <div className="text-[11px] font-medium text-indigo-400">
                  Softlligence Technologies · Est. 2018
                </div>
              </div>
            </div>
            <p className="mt-3.5 max-w-sm text-xs leading-relaxed text-slate-400">
              Trusted by growing organizations worldwide since 2018. Softlligence Technologies
              delivers secure, dedicated workspaces with enterprise governance, transparent billing,
              and round-the-clock reliability.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {[
                'Trusted Since 2018',
                'ISO-27001 Aligned',
                'SOC 2 Ready',
                'GDPR Compliant',
                '24/7 Enterprise Support',
              ].map((badge) => (
                <span
                  key={badge}
                  className="rounded-md bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-slate-200 ring-1 ring-slate-800"
                >
                  {badge}
                </span>
              ))}
            </div>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              99.99% Uptime SLA · All Systems Operational
            </div>
          </div>

          {/* Company Details */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">
              Company Details
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <div>
                  <span className="font-semibold text-slate-200">Softlligence Technologies</span>
                  <div className="text-[11px] text-slate-500">
                    Enterprise Cloud &amp; Multi-Tenant Software Solutions
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <span>Dhaka, Bangladesh · Global Multi-Region Cloud Operations</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <a
                  href="mailto:softlligence@gmail.com"
                  className="transition hover:text-white"
                >
                  softlligence@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <span>+880 1700-000000 (Enterprise Support Desk)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <span>24/7 Monitoring · Sun – Thu, 9:00 AM – 6:00 PM (BST)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Globe2 className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                <a
                  href="https://softlligence-saas-app.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-white"
                >
                  softlligence-saas-app.vercel.app
                </a>
              </li>
            </ul>
          </div>

          {/* Platform Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-3.5 space-y-2 text-xs text-slate-400">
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
                <Link href="/checkout?plan=pro" className="transition hover:text-white">
                  Plans &amp; Checkout
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition hover:text-white">
                  Super Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Security */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Account</h3>
            <ul className="mt-3.5 space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/login" className="transition hover:text-white">
                  Sign In
                </Link>
              </li>
              <li>
                <Link href="/signup" className="transition hover:text-white">
                  Register Account
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition hover:text-white">
                  Create Organization
                </Link>
              </li>
              <li>
                <Link href="/profile" className="transition hover:text-white">
                  Profile Settings
                </Link>
              </li>
              <li className="flex items-center gap-1.5 pt-2 text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span className="text-[11px] font-medium">Tenant Isolation Active</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>© 2026 Softlligence Technologies. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Trusted Since 2018</span>
            <span className="text-slate-700">•</span>
            <span>Strict Tenant Scoping</span>
            <span className="text-slate-700">•</span>
            <span>Dynamic Plan Feature Gating</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
