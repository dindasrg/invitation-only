"use server";

import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { safeNextPath } from "@/lib/auth/redirect";

export async function signInWithGoogle(formData: FormData) {
  const next = safeNextPath(formData.get("next"));
  const result = await getAuth().api.signInSocial({
    body: {
      provider: "google",
      callbackURL: next,
      errorCallbackURL: `/login?${new URLSearchParams({ next })}`,
    },
  });
  if (!result.url) throw new Error("Google sign-in returned no address");
  redirect(result.url);
}
