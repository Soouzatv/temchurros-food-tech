import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

import { getServerClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await getServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;

  if (claims?.sub) {
    await supabase.auth.signOut();
  }

  revalidatePath("/", "layout");

  return NextResponse.redirect(new URL("/admin/login", request.url), {
    status: 302,
  });
}
