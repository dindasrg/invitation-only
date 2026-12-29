import { getWedding } from "@/lib/data/couple/wedding";
import { DashboardNav } from "./nav";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const wedding = await getWedding();

  return (
    <div className="mx-auto flex max-w-6xl">
      {wedding && <DashboardNav />}
      <main className="min-w-0 flex-1 px-6 pt-12 pb-32 md:pb-16">{children}</main>
    </div>
  );
}
