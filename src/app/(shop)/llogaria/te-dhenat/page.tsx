import { ProfileForm } from "@/components/account/account-forms";
import { requireUser } from "@/lib/auth";

export default async function ProfilePage() {
  const { profile, user } = await requireUser("/llogaria/te-dhenat");
  return (
    <ProfileForm
      email={user.email ?? ""}
      defaults={{
        firstName: profile?.first_name ?? "",
        lastName: profile?.last_name ?? "",
        phone: profile?.phone ?? "",
      }}
    />
  );
}
