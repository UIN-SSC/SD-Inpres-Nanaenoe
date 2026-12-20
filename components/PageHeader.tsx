import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs: { label: string; href?: string }[];
}

export default function PageHeader({
  title,
  subtitle,
  breadcrumbs,
}: PageHeaderProps) {
  return (
    <section className="bg-gradient-to-r from-[#13315C] via-[#173d70] to-[#1B6B50] text-white py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full px-2 sm:px-4 lg:px-6">
        <nav className="flex items-center flex-wrap gap-1.5 text-xs text-slate-200 mb-3">
          <Link href="/" className="hover:text-amber-300 transition-colors">
            Beranda
          </Link>
          {breadcrumbs.map((bc, idx) => (
            <span key={idx} className="inline-flex items-center gap-1.5">
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              {bc.href ? (
                <Link
                  href={bc.href}
                  className="hover:text-amber-300 transition-colors"
                >
                  {bc.label}
                </Link>
              ) : (
                <span className="text-amber-300 font-semibold">{bc.label}</span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2.5 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
