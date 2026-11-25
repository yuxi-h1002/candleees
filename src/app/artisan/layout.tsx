import { redirect } from "next/navigation";
import { ArtisanShell } from "@/components/artisan-shell";
import { getSession } from "@/lib/session";

export default async function ArtisanLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession("artisan");
  if (!user) redirect("/sign-in?role=artisan&next=/artisan");
  return <ArtisanShell>{children}</ArtisanShell>;
}
