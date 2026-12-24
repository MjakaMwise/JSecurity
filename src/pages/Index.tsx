import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { animate, onScroll } from "animejs";

import { Shield, Lock, Camera, ClipboardList, UserCheck, Siren, Microscope, Bot, Globe } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import TypewriterEffect from "@/components/aceternity/TypewriterEffect";
import Spotlight from "@/components/aceternity/Spotlight";
import Meteors from "@/components/aceternity/Meteors";
import CardHoverEffect from "@/components/aceternity/CardHoverEffect";
import CCTVAnimation from "@/components/CCTVAnimation";
import ContactSection from "@/components/ContactSection";
import { industryEntries } from "@/components/SvgIcons";
import { canBeReached } from "@/lib/contact";
import { claims } from "@/content/claims";
import { usePublicContent } from "@/lib/publicContent";
import { usePageMeta } from "@/hooks/usePageMeta";

// Claims are left out until the company has confirmed them, see src/content/claims.ts.
const emergencyResponse = () =>
  claims.responseTime.confirmed
    ? claims.responseTime.service
    : { description: "Rapid deployment teams for emergencies across Nairobi.", tag: "Rapid Deployment" };

const getServices = () => [
  { icon: <Shield className="w-8 h-8" />, title: "Physical Security", description: "Elite-trained guards providing comprehensive on-site protection for your premises.", tag: "On-site Protection" },
  { icon: <Lock className="w-8 h-8" />, title: "Cybersecurity Solutions", description: "Advanced threat detection, penetration testing, and network defense.", tag: "Threat Intelligence" },
  { icon: <Camera className="w-8 h-8" />, title: "CCTV & Surveillance", description: "AI-powered surveillance systems with real-time monitoring and analytics.", tag: claims.roundTheClock.confirmed ? claims.roundTheClock.tag : "Smart Surveillance" },
  { icon: <ClipboardList className="w-8 h-8" />, title: "Security Consulting", description: "Risk assessments and security strategy tailored to your organization.", tag: "Strategic Advisory" },
  { icon: <UserCheck className="w-8 h-8" />, title: "Executive Protection", description: "Discreet close protection for executives and high-profile individuals.", tag: "Close Protection" },
  { icon: <Siren className="w-8 h-8" />, title: "Emergency Response", ...emergencyResponse() },
  { icon: <Microscope className="w-8 h-8" />, title: "Forensics Services", description: "Digital and physical forensic investigation, with reports prepared for use in court.", tag: "Digital Forensics" },
  { icon: <Bot className="w-8 h-8" />, title: "Agentic Security", description: "Autonomous AI agents that detect, analyze, and respond to threats in real-time.", tag: "AI-Driven Autonomy" },
  { icon: <Globe className="w-8 h-8" />, title: "Networking & Network Services", description: "Enterprise network design, implementation, and security hardening.", tag: "Network Infrastructure" },
];

/** The categories of the admin area, see src/content/categories.ts. */
const SERVICE_ICONS: Record<string, LucideIcon> = {
  "AI & Automation": Bot,
  "CCTV & Surveillance": Camera,
  Consulting: ClipboardList,
  Cybersecurity: Lock,
  "Emergency Response": Siren,
  "Executive Protection": UserCheck,
  Forensics: Microscope,
  Guarding: Shield,
  Networking: Globe,
};

/** The services from the admin area, or the built-in ones as long as none is active there. */
const useServices = () => {
  const { items } = usePublicContent("services");
  if (items.length === 0) return getServices();
  return items.map(({ name, description, category, features }) => {
    const Icon = SERVICE_ICONS[category] ?? Shield;
    return { icon: <Icon className="w-8 h-8" />, title: name, description, tag: category, features };
  });
};

const getReasons = () =>
  [
    { title: "Single Security Partner", desc: "Physical, digital, and consulting — all under one roof. No fragmented vendors." },
    claims.licence.confirmed && claims.licence.reason,
    { title: "Technology-First Operations", desc: "AI analytics, real-time dashboards, and automated threat response systems." },
    claims.responseTime.confirmed && claims.responseTime.reason,
    claims.compliance.confirmed && claims.compliance.reason,
    { title: "Transparent Monthly Reporting", desc: "Detailed incident reports, KPI dashboards, and performance reviews." },
  ].filter(Boolean);

const getStats = () =>
  [claims.clients, claims.responseTime, claims.roundTheClock, claims.experience]
    .filter((claim) => claim.confirmed)
    .map((claim) => claim.stat);

const Index = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const stats = getStats();
  const services = useServices();
  const { items: team } = usePublicContent("team");
  usePageMeta({
    title: "JSecurity Ltd — Your Safety. Our Mission. | Nairobi Security Services",
    description: "JSecurity Ltd provides integrated physical and digital security for businesses and individuals in Nairobi and across Kenya.",
  });

  useEffect(() => {
    // Hero shapes scroll-driven parallax
    if (heroRef.current) {
      const shapes = heroRef.current.querySelectorAll(".hero-shape");
      if (shapes.length > 0) {
        animate(shapes, {
          translateY: (_el: Element, i: number) => [0, (i % 2 === 0 ? -80 : 80)],
          rotate: (_el: Element, i: number) => [0, (i % 2 === 0 ? 90 : -60)],
          duration: 1000,
          ease: "linear",
          autoplay: onScroll({
            target: heroRef.current,
            sync: true,
          }),
        });
      }
    }

  }, []);

  return (
    <div className="pt-16">
      {/* Hero */}
      <section ref={heroRef} className="relative section-padding min-h-[90vh] flex items-center overflow-hidden" style={{ background: "#07122E" }}>
        <Spotlight className="top-0 left-1/4 opacity-40" />
        <Meteors number={12} />

        {/* Floating geometric shapes */}
        <svg className="hero-shape absolute top-20 left-[10%] opacity-20 will-change-transform" width="60" height="60" viewBox="0 0 60 60" style={{ color: "#00D4FF" }}>
          <polygon points="30,2 58,17 58,47 30,62 2,47 2,17" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg className="hero-shape absolute top-32 right-[15%] opacity-15 will-change-transform" width="40" height="40" viewBox="0 0 40 40" style={{ color: "#008CBF" }}>
          <polygon points="20,2 38,11 38,31 20,40 2,31 2,11" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg className="hero-shape absolute bottom-32 left-[20%] opacity-10 will-change-transform" width="80" height="80" viewBox="0 0 80 80" style={{ color: "#00D4FF" }}>
          <circle cx="40" cy="40" r="38" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="4 6" />
        </svg>
        <svg className="hero-shape absolute top-1/2 right-[8%] opacity-15 will-change-transform" width="30" height="30" viewBox="0 0 30 30" style={{ color: "#00D4FF" }}>
          <rect x="2" y="2" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1" transform="rotate(45 15 15)" />
        </svg>
        <div className="hero-shape absolute bottom-20 right-[25%] w-2 h-2 rounded-full opacity-30 will-change-transform" style={{ background: "#00D4FF" }} />
        <div className="hero-shape absolute top-40 left-[40%] w-1 h-16 opacity-10 will-change-transform" style={{ background: "#008CBF" }} />

        <div className="container mx-auto text-center max-w-4xl relative z-10">
          <span className="badge-pill mx-auto mb-6 w-fit">
            {claims.marketLeader.confirmed ? claims.marketLeader.badge : "Integrated Security in Kenya"}
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-display font-black leading-[0.95] mb-6" style={{ color: "#FFFFFF" }}>
            <TypewriterEffect
              words={[
                { text: "PROTECT WHAT" },
                { text: "MATTERS MOST.", className: "text-cyan italic font-normal" },
              ]}
            />
          </h1>
          <div className="rule mx-auto" style={{ background: "#00D4FF" }} />
          <p className="text-sm md:text-base max-w-2xl mx-auto mb-10 font-light leading-relaxed" style={{ color: "#B0BED1" }}>
            Integrated physical + digital security for businesses and individuals across Kenya. One partner. Total protection.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" style={{ background: "#00D4FF", color: "#07122E", border: "1px solid #00D4FF" }}>
              {canBeReached() ? (
                <Link to="/#contact">Request Free Assessment</Link>
              ) : (
                <Link to="/#services">See Our Services</Link>
              )}
            </Button>
          </div>
          {stats.length > 0 && (
            <div className="flex flex-wrap justify-center gap-8 md:gap-16 mt-16">
              {stats.map((s) => (
                <div key={s.label}>
                  <div className="stat-number">{s.value}</div>
                  <div className="text-xs font-mono mt-2 tracking-wider uppercase" style={{ color: "#B0BED1", opacity: 0.6 }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Services */}
      <section id="services" className="section-padding" style={{ background: "#0D1B45" }}>
        <div className="container mx-auto">
          <div className="text-center mb-16 reveal-item">
            <span className="badge-pill mb-4 inline-block">OUR SERVICES</span>
            <h2 className="text-3xl md:text-4xl font-display font-black leading-tight" style={{ color: "#FFFFFF" }}>
              Comprehensive<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Security Solutions</em>
            </h2>
          </div>
          <div className="reveal-item">
            <CardHoverEffect items={services} />
          </div>
        </div>
      </section>

      {/* CCTV Animation */}
      <section className="section-padding" style={{ background: "#07122E" }}>
        <div className="container mx-auto">
          <div className="text-center mb-10">
            <span className="badge-pill mb-4 inline-block">CCTV &amp; SURVEILLANCE</span>
            <h2 className="text-3xl md:text-4xl font-display font-black leading-tight" style={{ color: "#FFFFFF" }}>
              {claims.roundTheClock.confirmed ? "24/7" : "AI-Powered"}<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Surveillance</em> Operations
            </h2>
            <div className="rule mx-auto" style={{ background: "#00D4FF" }} />
            <p className="mt-3 max-w-lg mx-auto text-sm font-light leading-relaxed" style={{ color: "#B0BED1" }}>
              Our AI-powered CCTV systems provide real-time threat detection and automated response protocols.
            </p>
          </div>
          <figure>
            <CCTVAnimation />
            <figcaption className="mt-4 text-center text-xs font-light" style={{ color: "#B0BED1" }}>
              Animated illustration, not a live camera.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Why JSecurity */}
      <section id="why" className="section-padding" style={{ background: "#0D1B45" }}>
        <div className="container mx-auto">
          <div className="text-center mb-16 reveal-item">
            <span className="badge-pill mb-4 inline-block">WHY CHOOSE US</span>
            <h2 className="text-3xl md:text-4xl font-display font-black leading-tight" style={{ color: "#FFFFFF" }}>
              Why<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>JSecurity</em>?
            </h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getReasons().map((r, i) => (
              <div key={r.title} className="glass-card p-6 reveal-item transition-all duration-300 hover:-translate-y-0.5" style={{ willChange: "transform" }}>
                <span className="text-3xl font-display font-black" style={{ color: "#00D4FF", opacity: 0.15 }}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-base font-display font-bold mt-3 mb-2" style={{ color: "#FFFFFF" }}>{r.title}</h3>
                <p className="text-xs font-light leading-relaxed" style={{ color: "#B0BED1" }}>{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries */}
      <section id="industries" className="section-padding" style={{ background: "#07122E" }}>
        <div className="container mx-auto text-center">
          <span className="badge-pill mb-4 inline-block reveal-item">INDUSTRIES WE SERVE</span>
          <h2 className="text-3xl md:text-4xl font-display font-black mb-12 reveal-item leading-tight" style={{ color: "#FFFFFF" }}>
            Securing<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Every Sector</em>
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {industryEntries.map((ind) => (
              <span key={ind.label} className="industry-chip reveal-item" style={{ willChange: "transform" }}>
                <ind.icon className="w-4 h-4" style={{ color: "#008CBF" }} />
                {ind.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      {team.length > 0 && (
        <section id="team" className="section-padding" style={{ background: "#0F2050" }}>
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <span className="badge-pill mb-4 inline-block">OUR TEAM</span>
              <h2 className="text-3xl md:text-4xl font-display font-black leading-tight" style={{ color: "#FFFFFF" }}>
                The People<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Behind Your Safety</em>
              </h2>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              {team.map((member) => (
                <div key={member.id} className="glass-card w-full p-6 sm:w-80">
                  <h3 className="text-base font-display font-bold break-words" style={{ color: "#FFFFFF" }}>{member.name}</h3>
                  <p className="text-sm mt-1" style={{ color: "#00D4FF" }}>{member.position}</p>
                  <p className="text-xs mt-1" style={{ color: "#B0BED1" }}>{member.department}</p>
                  {member.bio && (
                    <p className="text-sm mt-4 font-light leading-relaxed whitespace-pre-line break-words" style={{ color: "#B0BED1" }}>{member.bio}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      <ContactSection />
    </div>
  );
};

export default Index;
