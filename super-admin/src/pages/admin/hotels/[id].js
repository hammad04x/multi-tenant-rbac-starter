import { useRouter } from "next/router";
import HotelDetailView from "@/component/hotels/HotelDetailView";
import { SEOHead } from "@/component/common";

export default function HotelDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  if (!id) return null;

  return (
    <div className="w-full min-w-0">
      <SEOHead title="Hotel Details | HotelSuite Super Admin" />
      <HotelDetailView hotelId={id} />
    </div>
  );
}
