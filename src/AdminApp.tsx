import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { UserRole } from "@/api/users";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AuthProvider } from "@/components/admin/AuthProvider";
import { ProtectedRoute } from "@/components/admin/ProtectedRoute";
import { usePageMeta } from "@/hooks/usePageMeta";
import { ServerError } from "@/lib/server";
import { AccountPage } from "./pages/admin/AccountPage";
import { AuditLogsPage } from "./pages/admin/AuditLogsPage";
import { BlogManagementPage } from "./pages/admin/BlogManagementPage";
import { LoginPage } from "./pages/admin/LoginPage";
import { MessagesPage } from "./pages/admin/MessagesPage";
import { MFAVerifyPage } from "./pages/admin/MFAVerifyPage";
import { ReviewsManagementPage } from "./pages/admin/ReviewsManagementPage";
import { ServicesManagementPage } from "./pages/admin/ServicesManagementPage";
import { TeamManagementPage } from "./pages/admin/TeamManagementPage";
import { UserManagementPage } from "./pages/admin/UserManagementPage";
import NotFound from "./pages/NotFound.tsx";

const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // A refusal stays a refusal. Only a missing answer is worth a second try.
      retry: (count, error) => count < 1 && error instanceof ServerError && error.status === 0,
    },
  },
});

const only = (role: UserRole) => (
  <ProtectedRoute requiredRole={role}>
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  </ProtectedRoute>
);

/** Login and admin area. App.tsx loads this file only for the addresses below, and only when there is a server. */
const AdminApp = () => {
  const [queryClient] = useState(createQueryClient);
  usePageMeta({ title: "Admin | JSecurity Ltd", noindex: true });
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/mfa-verify" element={<MFAVerifyPage />} />
            <Route path="/mfa-setup" element={<Navigate to="/admin/account" replace />} />

            <Route element={only("editor")}>
              <Route path="/admin" element={<Navigate to="/admin/blog" replace />} />
              <Route path="/admin/blog" element={<BlogManagementPage />} />
              <Route path="/admin/reviews" element={<ReviewsManagementPage />} />
              <Route path="/admin/account" element={<AccountPage />} />
            </Route>
            <Route element={only("admin")}>
              <Route path="/admin/team" element={<TeamManagementPage />} />
              <Route path="/admin/services" element={<ServicesManagementPage />} />
              <Route path="/admin/messages" element={<MessagesPage />} />
              <Route path="/admin/audit" element={<AuditLogsPage />} />
            </Route>
            <Route element={only("super_admin")}>
              <Route path="/admin/users" element={<UserManagementPage />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default AdminApp;
