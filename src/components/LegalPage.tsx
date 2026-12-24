import type { ReactNode } from "react";

interface LegalPageProps {
  title: string;
  updated: string;
  children: ReactNode;
}

const LegalPage = ({ title, updated, children }: LegalPageProps) => (
  <div className="pt-16" style={{ background: "#0D1B45" }}>
    <section className="section-padding" style={{ background: "#07122E" }}>
      <div className="container mx-auto max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-display font-black leading-tight mb-4" style={{ color: "#FFFFFF" }}>{title}</h1>
        <p className="text-sm" style={{ color: "#B0BED1" }}>Last changed: {updated}</p>
      </div>
    </section>
    <section className="section-padding">
      <div className="container mx-auto max-w-3xl">
        <div className="site-prose">{children}</div>
      </div>
    </section>
  </div>
);

export default LegalPage;
