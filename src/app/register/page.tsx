import Link from "next/link";
import { signUpAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/submit-button";

type RegisterPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const { error } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-6 py-10">
      <form action={signUpAction} className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-ink">Create advertiser account</h1>
        {error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <label className="mt-6 block text-sm font-medium text-steel" htmlFor="displayName">
          Contact name
        </label>
        <input className="mt-2 w-full rounded-md border px-3 py-2" id="displayName" name="displayName" required />
        <label className="mt-4 block text-sm font-medium text-steel" htmlFor="email">
          Email
        </label>
        <input className="mt-2 w-full rounded-md border px-3 py-2" id="email" name="email" type="email" required />
        <label className="mt-4 block text-sm font-medium text-steel" htmlFor="password">
          Password
        </label>
        <input
          className="mt-2 w-full rounded-md border px-3 py-2"
          id="password"
          name="password"
          type="password"
          minLength={8}
          required
        />
        <SubmitButton className="mt-6 w-full rounded-md bg-moss px-4 py-2 font-medium text-white transition hover:bg-ink" pendingLabel="Creating account...">
          Create account
        </SubmitButton>
        <p className="mt-4 text-sm text-steel">
          Already registered?{" "}
          <Link className="font-medium text-moss" href="/login">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
