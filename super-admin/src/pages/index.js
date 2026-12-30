import Login from "@/component/auth/Login";
import SEOHead from "@/component/common/SEOHead";

export default function Home() {
  return (
    <>
      <SEOHead title="Login | HotelSuite Super Admin" description="Sign in to Super Admin Panel" />
      <Login />
    </>
  );
}

Home.getLayout = (page) => page;
