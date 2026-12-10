import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sanitizeProductContext } from "@/lib/chatContext";

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("support_messages")
      .select("id, user_id, sender_role, message, product_context, is_read, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(100);

    if (error) {
      return NextResponse.json({ ok: true, messages: [], tableMissing: error.code === "42P01" });
    }

    return NextResponse.json({ ok: true, messages: data ?? [] });
  } catch {
    return NextResponse.json({ ok: true, messages: [] });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Bạn cần đăng nhập để chat với Shop." }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_locked")
      .eq("id", user.id)
      .single();

    if (profile?.is_locked) {
      return NextResponse.json({ error: "Tài khoản của bạn đã bị khóa." }, { status: 403 });
    }

    if (profile?.role === "ADMIN") {
      return NextResponse.json(
        { error: "Tài khoản Admin vui lòng trả lời trong trang /admin." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const message = String(body.message ?? "").trim();
    const productContext = sanitizeProductContext(body.productContext);
    if (!message || message.length > 1000) {
      return NextResponse.json(
        { error: "Tin nhắn phải từ 1 đến 1000 ký tự." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("support_messages")
      .insert({
        user_id: user.id,
        sender_role: "CUSTOMER",
        message,
        product_context: productContext,
        is_read: false,
      })
      .select("id, user_id, sender_role, message, product_context, is_read, created_at")
      .single();

    if (error) {
      return NextResponse.json(
        {
          error:
            error.code === "42P01"
              ? "Hệ thống chat chưa được khởi tạo bảng support_messages trên Supabase."
              : error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, message: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi gửi tin nhắn." },
      { status: 500 }
    );
  }
}
