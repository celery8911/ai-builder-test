import Link from "next/link";
import { signInAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/submit-button";

type LoginPageProps = {
  searchParams: Promise<{ error?: string; message?: string; role?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error, message, role } = await searchParams;
  const isAdminLogin = role === "admin";

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-6">
      <form action={signInAction} className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-ink">{isAdminLogin ? "Admin sign in" : "Sign in"}</h1>
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        {message ? <p className="mt-4 rounded-md bg-blue-50 p-3 text-sm text-blue-700">{message}</p> : null}
        <label className="mt-6 block text-sm font-medium text-steel" htmlFor="email">
          Email
        </label>
        <input
          className="mt-2 w-full rounded-md border px-3 py-2"
          id="email"
          name="email"
          type="email"
          defaultValue={isAdminLogin ? "admin@example.com" : "advertiser@example.com"}
          required
        />
        <label className="mt-4 block text-sm font-medium text-steel" htmlFor="password">
          Password
        </label>
        <input
          className="mt-2 w-full rounded-md border px-3 py-2"
          id="password"
          name="password"
          type="password"
          defaultValue="password123"
          required
        />
        <SubmitButton className="mt-6 w-full rounded-md bg-moss px-4 py-2 font-medium text-white transition hover:bg-ink" pendingLabel="Signing in...">
          Sign in
        </SubmitButton>
        <p className="mt-4 text-sm text-steel">
          New advertiser?{" "}
          <Link className="font-medium text-moss" href="/register">
            Create account
          </Link>
        </p>
      </form>
    </main>
  );
}
