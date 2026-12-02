import { PasswordForm } from "@/components/auth/auth-forms";
import { requireUser } from "@/lib/auth";

export default async function PasswordPage() {
  await requireUser("/llogaria/fjalekalimi");
  return <PasswordForm />;
}
