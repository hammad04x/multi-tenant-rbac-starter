import Head from "next/head";
import React from "react";

export default function SEOHead({
  title = "HotelSuite | Modern Hotel Stays & Hospitality",
  description = "Discover curated hotel stays, luxury suites, and seamless booking experiences with HotelSuite.",
}) {
  return (
    <Head>
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
    </Head>
  );
}
