import Login from "@/component/auth/Login";
import SEOHead from "@/component/common/SEOHead";

export default function Home() {
  return (
    <>
      <SEOHead title="Login | HotelSuite Admin Panel" description="Sign in to Hotel Admin Panel" />
      <Login />
    </>
  );
}

Home.getLayout = (page) => page;
