import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";

export const useAuthRedirect = () => {
  const router = useRouter();
  const { admin, loading } = useAuth();

  const isAuthenticated = !loading && Boolean(admin);

  useEffect(() => {
    if (loading) return;

    const publicRoutes = ["/", "/login", "/signup", "/forgot-password", "/404"];
    const cleanPath = router.pathname.replace(/\/$/, "") || "/";
    const isPublicRoute = publicRoutes.includes(cleanPath);

    if (!isAuthenticated && !isPublicRoute) {
      router.replace("/login");
      return;
    }

    if (
      isAuthenticated &&
      (cleanPath === "/login" ||
        cleanPath === "/signup" ||
        cleanPath === "/forgot-password" ||
        cleanPath === "/")
    ) {
      router.replace("/admin/dashboard");
    }
  }, [router.pathname, isAuthenticated, loading, router]);

  return { isChecking: loading, isAuthenticated };
};
