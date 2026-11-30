import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();
    const [{ count: catCount, error: catErr }, { count: vchCount, error: vchErr }] =
      await Promise.all([
        supabase.from("categories").select("*", { count: "exact", head: true }),
        supabase.from("vouchers").select("*", { count: "exact", head: true }),
      ]);

    if (catErr || vchErr) {
      return NextResponse.json(
        { ok: false, error: catErr?.message ?? vchErr?.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      supabase: "connected",
      categoriesCount: catCount ?? 0,
      vouchersCount: vchCount ?? 0,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
