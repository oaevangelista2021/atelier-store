import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { RedirectIfSignedIn } from "@/components/redirect-if-signed-in";

export const metadata: Metadata = {
  title: "Create an account | Atelier",
};

export default function SignUpPage() {
  return (
    <main>
      <RedirectIfSignedIn />
      <AuthForm mode="sign-up" />
    </main>
  );
}
