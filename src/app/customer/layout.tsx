import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { BottomNav } from "@/components/bottom-nav";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  if ((session.user as any)?.role === "trainer") {
    redirect("/trainer/dashboard");
  }

  return (
    <div className="min-h-screen bg-white pb-20">
      {children}
      <BottomNav />
    </div>
  );
}
