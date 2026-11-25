import { getSession } from "@/lib/session";

export async function GET() {
  const [artisan, customer] = await Promise.all([getSession("artisan"), getSession("customer")]);
  return Response.json({ artisan, customer });
}
