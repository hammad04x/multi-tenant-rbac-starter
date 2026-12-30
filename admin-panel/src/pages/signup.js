import Signup from "@/component/auth/Signup";
import { SEOHead } from "@/component/common";

export default function SignupPage() {
  return (
    <>
      <SEOHead title="Register Hotel | HotelSuite Admin Panel" description="Register your hotel and create admin account" />
      <Signup />
    </>
  );
}

SignupPage.getLayout = (page) => page;
