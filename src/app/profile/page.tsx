import { ProfileDashboard } from "./profile-dashboard";
import { Suspense } from "react";

export default function ProfilePage() {
  return (
    <div className="flex items-center justify-center py-8 w-full">
      <Suspense fallback={<div>Loading...</div>}>
        <ProfileDashboard />
      </Suspense>
    </div>
  );
}

