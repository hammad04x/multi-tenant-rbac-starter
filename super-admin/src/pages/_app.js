import Layout from "@/component/layout/Layout";
import "@/styles/globals.css";
import { Toaster } from "@/lib/toast";
import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuthRedirect } from "@/hooks/useAuthRedirect";
import { AuthProvider } from "@/context/AuthContext";

function AuthRedirectWrapper({ children }) {
  const router = useRouter();
  const { isChecking, isAuthenticated } = useAuthRedirect();
  const publicRoutes = ["/", "/login", "/signup", "/forgot-password", "/404"];
  const isPublicRoute = publicRoutes.includes(router.pathname);

  if (isChecking) {
    return null;
  }

  if (!isAuthenticated && !isPublicRoute) {
    return null;
  }

  return <>{children}</>;
}

export default function App({ Component, pageProps }) {
  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = () => {
      const el = document.getElementById("main-content");
      if (el) {
        el.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    router.events.on("routeChangeComplete", handleRouteChange);
    return () => router.events.off("routeChangeComplete", handleRouteChange);
  }, [router]);

  const getLayout = Component.getLayout || ((page) => <Layout>{page}</Layout>);

  return (
    <AuthProvider>
      <AuthRedirectWrapper>
        <Toaster
          position="top-right"
          theme="light"
          offset={{ top: 16, right: 16 }}
          options={{
            duration: 6000,
            roundness: 16,
            autopilot: {
              expand: 1000,
              collapse: 4500,
            },
          }}
        />
        {getLayout(<Component {...pageProps} />)}
      </AuthRedirectWrapper>
    </AuthProvider>
  );
}
