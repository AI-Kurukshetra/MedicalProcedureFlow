import { ContactForm } from "@/components/contact/contact-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function ContactPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader isAuthenticated={false} />
      <section className="hero-mesh mx-auto max-w-[1800px] rounded-[2.5rem] px-6 py-16 lg:px-8 2xl:px-10">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="glass-panel fade-rise rounded-[2.5rem] p-8">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Contact</p>
            <h1 className="headline-font mt-3 text-4xl font-bold tracking-tight text-slate-950 lg:text-5xl">
              Talk with the ProcedureFlow team
            </h1>
            <p className="mt-4 text-sm leading-8 text-slate-600">
              Share your specialty, hospital size, implementation timeline, and clinical workflow goals. This page gives your website a real contact destination instead of dead navigation.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
