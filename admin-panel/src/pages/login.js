import Login from "@/component/auth/Login";
import SEOHead from "@/component/common/SEOHead";
import React from "react";

const LoginPage = () => {
  return (
    <>
      <SEOHead title="Login | HotelSuite Admin Panel" description="Sign in to Hotel Admin Panel" />
      <Login />
    </>
  );
};

LoginPage.getLayout = (page) => page;

export default LoginPage;
