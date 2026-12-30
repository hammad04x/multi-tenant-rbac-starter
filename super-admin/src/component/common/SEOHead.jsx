import Head from "next/head";
import React from "react";

const DEFAULT_TITLE = "Super Admin | Hotel Management";
const DEFAULT_DESCRIPTION = "Super Admin control panel for hotel management, bookings, vendors, and analytics.";

export default function SEOHead({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  noindex = true,
}) {
  const fullTitle = title.includes("Super Admin") ? title : `${title} | Super Admin`;

  return (
    <Head>
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow"} />
    </Head>
  );
}
