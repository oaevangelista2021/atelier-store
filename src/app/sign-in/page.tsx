import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { RedirectIfSignedIn } from "@/components/redirect-if-signed-in";

export const metadata: Metadata = {
  title: "Sign in | Atelier",
};

export default function SignInPage() {
  return (
    <main>
      <RedirectIfSignedIn />
      <AuthForm mode="sign-in" />
    </main>
  );
}
