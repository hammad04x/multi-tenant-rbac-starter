import Head from "next/head";
import React from "react";

const DEFAULT_TITLE = "Admin Panel | HotelSuite";
const DEFAULT_DESCRIPTION = "Hotel Admin Panel for managing rooms, bookings, guests, and billing.";

export default function SEOHead({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  noindex = true,
}) {
  const fullTitle = title.includes("HotelSuite") ? title : `${title} | HotelSuite`;

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow"} />
    </Head>
  );
}
