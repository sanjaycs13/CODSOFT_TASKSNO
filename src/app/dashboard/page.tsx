import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-guards";
import { DASHBOARD_PATH } from "@/types";

/** Post-login landing: sends each user to the dashboard for the role stored in the database. */
export default async function DashboardRedirect() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  redirect(DASHBOARD_PATH[user.role]);
}
