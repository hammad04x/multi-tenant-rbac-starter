import HotelSettingsView from "@/component/settings/HotelSettingsView";
import { SEOHead } from "@/component/common";

export default function SettingsPage() {
  return (
    <div className="w-full min-w-0">
      <SEOHead title="Hotel Settings | HotelSuite Admin Panel" />
      <HotelSettingsView />
    </div>
  );
}
