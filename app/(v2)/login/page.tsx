import Login from "@/components/pages/misc/Login";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Log in",
  description: "Signing in happens in the LAS Mobility fleet app. This page takes you to the app's own sign-in page.",
  path: "/login",
  noindex: true,
});

/** A hand-over to the product app. There is no login in this website. */
export default function LoginPage() {
  return <Login />;
}
