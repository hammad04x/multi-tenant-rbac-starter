import ProfileView from "@/component/profile/ProfileView";
import { SEOHead } from "@/component/common";

export default function ProfilePage() {
  return (
    <div className="w-full min-w-0">
      <SEOHead title="My Profile | HotelSuite Admin Panel" />
      <ProfileView />
    </div>
  );
}
