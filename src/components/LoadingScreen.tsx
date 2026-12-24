import { useEffect } from "react";
import { createTimeline } from "animejs";
import { rememberIntro } from "@/lib/intro";

/** A short intro on top of the page, which is already there underneath. A click or a key ends it. */
const LoadingScreen = ({ onComplete }: { onComplete: () => void }) => {
  useEffect(() => {
    rememberIntro();

    const tl = createTimeline({ defaults: { ease: "outExpo" }, onComplete });

    // Scanning line
    tl.add(".loading-scan-line", {
      top: ["0%", "100%"],
      duration: 1000,
      ease: "linear",
    }, 0);

    // Logo J letter
    tl.add(".loading-logo-j", {
      opacity: [0, 1],
      translateY: [20, 0],
      duration: 500,
    }, 0);

    // Logo SECURITY text
    tl.add(".loading-logo-text", {
      opacity: [0, 1],
      translateX: [-20, 0],
      duration: 500,
    }, 150);

    // Line and motto
    tl.add(".loading-line", {
      scaleX: [0, 1],
      duration: 700,
    }, 200);
    tl.add(".loading-motto", {
      opacity: [0, 1],
      duration: 500,
    }, 300);

    // Fade out entire screen
    tl.add(".loading-container", {
      opacity: [1, 0],
      duration: 250,
      ease: "linear",
    }, 1000);

    // Animations rest while the tab is in the background. The page must not wait for them.
    const fallback = window.setTimeout(onComplete, 2500);
    window.addEventListener("keydown", onComplete);

    return () => {
      tl.pause();
      window.clearTimeout(fallback);
      window.removeEventListener("keydown", onComplete);
    };
  }, [onComplete]);

  return (
    <div
      className="loading-container fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{ background: "#07122E" }}
      onClick={onComplete}
      aria-hidden="true"
    >
      {/* Scan line */}
      <div className="loading-scan-line absolute left-0 right-0 h-px pointer-events-none" style={{ background: "#00D4FF", opacity: 0.6 }} />

      {/* Grid background */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `
          linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "40px 40px",
      }} />

      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <span
          className="loading-logo-j text-6xl font-black italic"
          style={{ color: "#00D4FF", opacity: 0, fontFamily: "Calibri, sans-serif" }}
        >
          J
        </span>
        <span
          className="loading-logo-text text-lg font-medium tracking-[0.4em]"
          style={{ color: "#FFFFFF", opacity: 0, fontFamily: "Calibri, sans-serif" }}
        >
          SECURITY
        </span>
      </div>

      <div className="loading-line w-64 h-px mb-4" style={{ background: "#00D4FF" }} />

      <div className="loading-motto font-mono text-xs tracking-widest uppercase" style={{ color: "#B0BED1", opacity: 0 }}>
        Your Safety. Our Mission.
      </div>
    </div>
  );
};

export default LoadingScreen;
