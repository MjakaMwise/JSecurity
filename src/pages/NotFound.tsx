import { Link } from "react-router-dom";
import { usePageMeta } from "@/hooks/usePageMeta";

const NotFound = () => {
  usePageMeta({ title: "Page not found | JSecurity Ltd", noindex: true });

  return (
    <div className="flex min-h-screen items-center justify-center" style={{ background: "#07122E" }}>
      <div className="text-center">
        <h1 className="mb-4 text-7xl font-display font-black" style={{ color: "#FFFFFF" }}>404</h1>
        <p className="mb-4 text-sm font-mono tracking-wider uppercase" style={{ color: "#B0BED1" }}>Page not found</p>
        <Link to="/" className="text-xs font-mono tracking-wider uppercase hover:underline" style={{ color: "#00D4FF" }}>
          Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
