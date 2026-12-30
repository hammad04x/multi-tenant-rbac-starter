import UsersTabs from "@/component/users/UsersTabs";
import { SEOHead } from "@/component/common";

export default function UsersPage() {
  return (
    <div className="w-full min-w-0">
      <SEOHead title="Users & Roles | HotelSuite Admin Panel" description="Manage hotel staff and roles" />
      <UsersTabs />
    </div>
  );
}
