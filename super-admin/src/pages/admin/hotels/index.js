import HotelsList from "@/component/hotels/HotelsList";
import { SEOHead } from "@/component/common";

export default function HotelsPage() {
  return (
    <div className="w-full min-w-0">
      <SEOHead title="Hotels | HotelSuite Super Admin" description="Manage registered hotels" />
      <HotelsList />
    </div>
  );
}
