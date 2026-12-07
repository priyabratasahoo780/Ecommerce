import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import RegisterForm from "@/components/auth/register-form";

type Props = {
  searchParams: Promise<{ callbackUrl?: string; redirect?: string }>;
};

export default async function RegisterPage({ searchParams }: Props) {
  const [user, resolved] = await Promise.all([getSessionUser(), searchParams]);
  const target = resolved?.callbackUrl || resolved?.redirect;

  if (user) {
    if (target && target.startsWith("/") && !target.startsWith("//")) {
      redirect(target);
    }
    redirect(user.role === "ADMIN" ? "/admin" : "/orders");
  }

  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim()
  );

  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-stone-500">
          Loading registration...
        </div>
      }
    >
      <RegisterForm googleEnabled={googleEnabled} />
    </Suspense>
  );
}
