import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin-auth";
import { hasAuth } from "@/lib/config";
import { LoginForm } from "./LoginForm";

export default async function AdminLoginPage() {
  if (!hasAuth) redirect("/admin");
  if (await currentAdmin()) redirect("/admin");
  return (
    <div>
      <h1 className="display text-5xl sm:text-6xl">Admin sign in</h1>
      <p className="mt-4 text-muted">Anyone can create an account, but only emails listed in ADMIN_EMAILS can enter the admin area.</p>
      <LoginForm />
    </div>
  );
}
