import { redirect } from "next/navigation";
import { getCurrentUser, homeFor } from "@/lib/auth";

// "/" sends users to their area, or to /login when signed out (PRD section 3).
export default async function Home() {
  const user = await getCurrentUser();
  redirect(user ? homeFor(user.role) : "/login");
}
