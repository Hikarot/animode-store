import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Bạn cần đăng nhập để gửi đánh giá." },
        { status: 401 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_locked")
      .eq("id", user.id)
      .single();

    if (profile?.is_locked) {
      return NextResponse.json(
        { error: "Tài khoản của bạn đã bị khóa." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const productId = String(body.productId ?? "").trim();
    const rating = Number(body.rating);
    const comment = String(body.comment ?? "").trim();

    if (!productId || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Số sao đánh giá không hợp lệ (1-5)." },
        { status: 400 }
      );
    }

    if (comment.length < 3 || comment.length > 1000) {
      return NextResponse.json(
        { error: "Nội dung đánh giá phải từ 3 đến 1000 ký tự." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: productId,
        user_id: user.id,
        rating,
        comment,
        status: "PUBLISHED",
      })
      .select("id, rating, comment, created_at, profiles(full_name)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, review: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lỗi gửi đánh giá." },
      { status: 500 }
    );
  }
}
