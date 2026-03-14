import Link from "next/link";

export function SiteFooter() {
  const links = [
    { label: "Platform", href: "/platform" },
    { label: "Specialties", href: "/specialties" },
    { label: "Compliance", href: "/compliance" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <footer className="border-t border-slate-200/80 bg-[linear-gradient(180deg,_rgba(248,250,255,0.82),_rgba(244,248,255,0.92))]">
      <div className="mx-auto grid max-w-[1800px] gap-8 px-6 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-8 2xl:px-10">
        <div>
          <div className="headline-font text-2xl font-bold text-slate-950">ProcedureFlow</div>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Enterprise-grade procedure documentation, patient intake, reporting, image review, and compliance workflows for modern clinical teams.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {links.map((item) => (
            <Link key={item.href} href={item.href} className="tile-hover rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
