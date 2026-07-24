import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ROLE_DASHBOARD_PATHS } from "@/lib/constants";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return <DashboardShell session={session}>{children}</DashboardShell>;
}
