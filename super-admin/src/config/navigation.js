import { LayoutDashboard, Building2 } from "@/component/common/icons";

export const menuItems = [
  {
    section: "Main",
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: LayoutDashboard,
    keywords: ["home", "overview", "metrics", "stats", "summary", "kpi"],
  },
  {
    section: "Management",
    label: "Hotels",
    path: "/admin/hotels",
    icon: Building2,
    keywords: ["hotels", "properties", "resorts", "locations"],
  },
];

export const getSearchablePages = () =>
  menuItems.map((item) => ({
    id: `${item.label}-${item.path}`,
    title: item.label,
    module: item.section || "General",
    path: item.path,
    icon: item.icon,
    keywords: [
      item.label.toLowerCase(),
      ...(item.keywords || []).map((k) => k.toLowerCase()),
    ],
  }));

export const filterPages = (query, maxResults = 10) => {
  if (!query || !query.trim()) return [];

  const cleanQuery = query.toLowerCase().trim();
  const allPages = getSearchablePages();

  const matched = allPages.filter((page) => {
    if (page.title.toLowerCase().includes(cleanQuery)) return true;
    if (page.module.toLowerCase().includes(cleanQuery)) return true;
    if (page.path.toLowerCase().includes(cleanQuery)) return true;
    if (page.keywords.some((kw) => kw.includes(cleanQuery))) return true;
    return false;
  });

  matched.sort((a, b) => {
    const aStartsWith = a.title.toLowerCase().startsWith(cleanQuery);
    const bStartsWith = b.title.toLowerCase().startsWith(cleanQuery);
    if (aStartsWith && !bStartsWith) return -1;
    if (!aStartsWith && bStartsWith) return 1;
    return 0;
  });

  return matched.slice(0, maxResults);
};
