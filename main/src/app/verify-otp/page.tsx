import { redirect } from "next/navigation";
import OtpVerifyView from "@/components/auth/OtpVerifyView";

type SearchParams = Promise<{ email?: string }>;

export default async function VerifyOtpPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { email } = await searchParams;

  if (!email) redirect("/login");

  return <OtpVerifyView email={decodeURIComponent(email)} />;
}
