import { useRouter } from "next/router";
import EmployeeDetailView from "@/component/users/EmployeeDetailView";
import { SEOHead } from "@/component/common";

export default function EmployeeDetailPage() {
  const router = useRouter();
  const { id } = router.query;

  if (!id) return null;

  return (
    <div className="w-full min-w-0">
      <SEOHead title="Employee Details | HotelSuite Admin Panel" />
      <EmployeeDetailView staffId={id} />
    </div>
  );
}
