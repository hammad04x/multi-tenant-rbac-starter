import AddEditRole from "@/component/users/AddEditRole";
import { SEOHead } from "@/component/common";

export default function CreateRolePage() {
  return (
    <div className="w-full min-w-0">
      <SEOHead title="New Security Role | HotelSuite Admin Panel" />
      <AddEditRole mode="create" />
    </div>
  );
}
