import { Component, lazy, Suspense, useCallback, useState } from "react";
import type { ReactNode } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LoadingScreen from "@/components/LoadingScreen";
import ScrollManager from "@/components/ScrollManager";
import { shouldShowIntro } from "@/lib/intro";
import { hasServer } from "@/lib/server";
import Index from "./pages/Index.tsx";
import Blog from "./pages/Blog.tsx";
import BlogDetail from "./pages/BlogDetail.tsx";
import Reviews from "./pages/Reviews.tsx";
import Privacy from "./pages/Privacy.tsx";
import Terms from "./pages/Terms.tsx";
import NotFound from "./pages/NotFound.tsx";

// The admin area is a separate download, so visitors of the website never load it.
const AdminApp = lazy(() => import("./AdminApp.tsx"));

/** Without a server these addresses do not exist, and the website shows its "not found" page. */
const isAdminPath = (pathname: string) =>
  hasServer() && /^\/(admin|login|mfa-setup|mfa-verify)(\/|$)/i.test(pathname);

const Notice = ({ children }: { children: ReactNode }) => (
  <div role="status" className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center text-sm">
    {children}
  </div>
);

/** Shown when the separate download fails, for example without a connection. */
class LoadErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Notice>
        <p>This page could not be loaded. Please check your connection and try again.</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </Notice>
    );
  }
}

const Website = () => (
  <>
    <Navbar />
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:id" element={<BlogDetail />} />
      <Route path="/reviews" element={<Reviews />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <Footer />
  </>
);

const Pages = () => {
  const { pathname } = useLocation();
  if (!isAdminPath(pathname)) return <Website />;
  return (
    <LoadErrorBoundary>
      <Suspense fallback={<Notice>Loading…</Notice>}>
        <AdminApp />
      </Suspense>
    </LoadErrorBoundary>
  );
};

const App = () => {
  const [intro, setIntro] = useState(() => !isAdminPath(window.location.pathname) && shouldShowIntro());
  const endIntro = useCallback(() => setIntro(false), []);

  return (
    <BrowserRouter>
      {intro && <LoadingScreen onComplete={endIntro} />}
      <ScrollManager />
      <Pages />
    </BrowserRouter>
  );
};

export default App;
