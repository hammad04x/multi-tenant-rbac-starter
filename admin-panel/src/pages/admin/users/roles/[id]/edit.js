import { useRouter } from "next/router";
import AddEditRole from "@/component/users/AddEditRole";
import { SEOHead } from "@/component/common";

export default function EditRolePage() {
  const router = useRouter();
  const { id } = router.query;

  if (!id) return null;

  return (
    <div className="w-full min-w-0">
      <SEOHead title="Edit Role Permissions | HotelSuite Admin Panel" />
      <AddEditRole mode="edit" roleId={id} />
    </div>
  );
}
