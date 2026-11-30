"use client";

import React from "react";
import { X, Trash2, Plus, Minus, ShieldAlert, ArrowRight, PackageCheck, Clock } from "lucide-react";
import {
  ProductItem,
  ProductVariant,
  calcDeposit30,
  formatVND,
} from "@/data/mockProducts";

export interface CartEntry {
  product: ProductItem;
  variant: ProductVariant;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartEntry[];
  onUpdateQty: (variantId: string, delta: number) => void;
  onRemove: (variantId: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const inStockItems = items.filter((i) => i.variant.status === "IN_STOCK");
  const preOrderItems = items.filter((i) => i.variant.status === "PRE_ORDER");

  const inStockTotal = inStockItems.reduce(
    (sum, i) => sum + i.variant.price * i.quantity,
    0
  );
  const preOrderFullTotal = preOrderItems.reduce(
    (sum, i) => sum + i.variant.price * i.quantity,
    0
  );
  const preOrderDepositTotal = preOrderItems.reduce(
    (sum, i) => sum + calcDeposit30(i.variant.price) * i.quantity,
    0
  );
  const payTodayTotal = inStockTotal + preOrderDepositTotal;

  const renderGroup = (
    title: string,
    badgeColor: string,
    icon: React.ReactNode,
    groupItems: CartEntry[],
    isPreOrder: boolean
  ) => {
    if (groupItems.length === 0) return null;
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            {icon}
            <h3 className={`text-xs font-bold uppercase tracking-wider ${badgeColor}`}>
              {title} ({groupItems.length})
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">
            {isPreOrder ? "Thanh toán VietQR cọc 30%" : "Hỗ trợ COD / VietQR"}
          </span>
        </div>

        {groupItems.map(({ product, variant, quantity }) => (
          <div
            key={variant.id}
            className="flex gap-3 rounded-xl border border-white/[0.07] bg-[#161B28] p-3"
          >
            <div className={`h-16 w-14 shrink-0 rounded-lg bg-gradient-to-br ${product.accentGradient} border border-white/10 flex items-center justify-center text-[10px] font-bold text-cyan-300`}>
              {product.scale}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {product.name}
              </p>
              <p className="text-xs text-slate-400">{variant.name}</p>
              <div className="mt-1.5 flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-cyan-300 tabular-nums">
                    {formatVND(variant.price)}
                  </span>
                  {isPreOrder && (
                    <p className="text-[11px] text-amber-300 tabular-nums">
                      Cọc 30%: {formatVND(calcDeposit30(variant.price) * quantity)}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(variant.id, -1)}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(variant.id, 1)}
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(variant.id)}
                    className="ml-1 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0D1017] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Giỏ hàng AniMode
            </h2>
            <p className="text-xs text-slate-400">
              Tự động tách nhóm Có sẵn & Pre-order
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm text-slate-400">
                Giỏ hàng đang trống. Hãy chọn một mô hình bạn yêu thích nhé!
              </p>
            </div>
          ) : (
            <>
              {inStockItems.length > 0 && preOrderItems.length > 0 && (
                <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-3 text-xs text-cyan-200">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span>
                    Giỏ hàng có cả <strong>Hàng có sẵn</strong> và{" "}
                    <strong>Pre-order</strong>. Khi thanh toán, hệ thống sẽ tách thành 2 mã đơn để giao món có sẵn ngay cho bạn.
                  </span>
                </div>
              )}

              {renderGroup(
                "Hàng có sẵn — Giao ngay",
                "text-emerald-400",
                <PackageCheck className="h-4 w-4 text-emerald-400" />,
                inStockItems,
                false
              )}

              {renderGroup(
                "Hàng Pre-order — Cọc 30%",
                "text-amber-400",
                <Clock className="h-4 w-4 text-amber-400" />,
                preOrderItems,
                true
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-white/10 bg-[#121620] p-5 space-y-3">
            {inStockTotal > 0 && (
              <div className="flex justify-between text-xs text-slate-300 tabular-nums">
                <span>Tiền hàng có sẵn (100%)</span>
                <span>{formatVND(inStockTotal)}</span>
              </div>
            )}
            {preOrderDepositTotal > 0 && (
              <>
                <div className="flex justify-between text-xs text-amber-300 tabular-nums">
                  <span>Tiền cọc Pre-order (30%)</span>
                  <span>{formatVND(preOrderDepositTotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 tabular-nums">
                  <span>Còn lại thanh toán khi hàng về (70%)</span>
                  <span>{formatVND(preOrderFullTotal - preOrderDepositTotal)}</span>
                </div>
              </>
            )}
            <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
              <span className="text-sm font-semibold text-white">
                Cần thanh toán hôm nay
              </span>
              <span className="font-display text-xl font-bold text-cyan-400 tabular-nums">
                {formatVND(payTodayTotal)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="/cart"
                onClick={onClose}
                className="flex items-center justify-center rounded-xl border border-white/15 bg-white/5 py-3 text-xs font-bold text-white transition hover:bg-white/10"
              >
                Xem Giỏ Hàng
              </a>
              <a
                href="/checkout"
                onClick={onClose}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-cyan-400 py-3 text-xs font-bold text-slate-950 shadow-[0_0_24px_rgba(6,182,212,0.4)] transition hover:bg-cyan-300"
              >
                <span>Thanh toán</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
