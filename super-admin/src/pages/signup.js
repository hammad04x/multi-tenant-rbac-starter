import Signup from "@/component/auth/Signup";
import { SEOHead } from "@/component/common";

export default function SignupPage() {
  return (
    <>
      <SEOHead title="Signup | HotelSuite Super Admin" description="Create Super Admin account" />
      <Signup />
    </>
  );
}

SignupPage.getLayout = (page) => page;
