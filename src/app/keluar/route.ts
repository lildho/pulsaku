import { NextResponse, type NextRequest } from "next/server";
import { deleteSession } from "@/lib/session";

// Clears the session cookie and returns to /login. Used when the DAL finds a
// session for a deactivated account (Server Components cannot delete cookies).
// Deleting one's own cookie needs no authorization.
export async function GET(request: NextRequest) {
  await deleteSession();
  const target = new URL("/login", request.url);
  if (request.nextUrl.searchParams.get("alasan") === "nonaktif") {
    target.searchParams.set("pesan", "nonaktif");
  }
  return NextResponse.redirect(target);
}
