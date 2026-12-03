import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("full_name, phone, role, default_address, created_at")
    .eq("id", user.id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, profile });
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
    }

    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const avatarUrl = String(body.avatarUrl ?? "").trim();

    if (fullName.length < 2) {
      return NextResponse.json(
        { error: "Họ tên phải có ít nhất 2 ký tự." },
        { status: 400 }
      );
    }

    if (phone && !/^(0|\+84)\d{8,10}$/.test(phone.replace(/[\s.-]/g, ""))) {
      return NextResponse.json(
        { error: "Số điện thoại Việt Nam không hợp lệ." },
        { status: 400 }
      );
    }

    const defaultAddressPayload: Record<string, string> = {};
    if (address) defaultAddressPayload.address = address;
    if (avatarUrl && (avatarUrl.startsWith("/") || avatarUrl.startsWith("https://"))) {
      defaultAddressPayload.avatarUrl = avatarUrl;
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName,
        phone: phone || null,
        default_address: defaultAddressPayload,
      })
      .eq("id", user.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi cập nhật hồ sơ." },
      { status: 500 }
    );
  }
}
