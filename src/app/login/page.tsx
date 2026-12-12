import Image from "next/image";
import { LoginButton } from "./login-button";

const ERRORS: Record<string, string> = {
  denied: "החשבון הזה לא מורשה להיכנס.",
  failed: "ההתחברות נכשלה. נסה שוב.",
};

/** Sign-in screen: Google only. */
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main data-domain="dev" className="grid min-h-dvh place-items-center p-6">
      <div className="card w-full max-w-sm p-8 text-center shadow-sm">
        <Image src="/icon.svg" alt="" width={48} height={48} className="mx-auto mb-4" />
        <h1 className="text-2xl font-bold">CRM</h1>
        <p className="mt-1 text-sm text-muted">לידים ועסקאות, פיתוח וצילום</p>
        {error && ERRORS[error] && <p className="mt-4 rounded-lg bg-red-50 p-2 text-sm text-bad">{ERRORS[error]}</p>}
        <LoginButton />
      </div>
    </main>
  );
}
