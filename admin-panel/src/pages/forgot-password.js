import ForgotPassword from "@/component/auth/ForgotPassword";
import { SEOHead } from "@/component/common";

export default function ForgotPasswordPage() {
  return (
    <>
      <SEOHead title="Forgot Password | HotelSuite Admin Panel" />
      <ForgotPassword />
    </>
  );
}
