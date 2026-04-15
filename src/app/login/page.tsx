import LoginView from "@/components/auth/LoginView";

type SearchParams = Promise<{ error?: string }>;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error } = await searchParams;

  return <LoginView error={error} />;
}
