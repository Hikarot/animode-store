import crypto from "crypto";

export const VNPAY_SANDBOX_URL =
  process.env.VNP_URL?.trim() ||
  "https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html";

export function getVnpayCredentials() {
  const tmnCode = process.env.VNP_TMN_CODE?.trim() ?? "";
  const hashSecret = process.env.VNP_HASH_SECRET?.trim() ?? "";
  return {
    tmnCode,
    hashSecret,
    configured: Boolean(tmnCode && hashSecret),
  };
}

function formatVietnamTimestamp(date: Date): string {
  const vnMs = date.getTime() + 7 * 60 * 60 * 1000;
  const vn = new Date(vnMs);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    String(vn.getUTCFullYear()) +
    pad(vn.getUTCMonth() + 1) +
    pad(vn.getUTCDate()) +
    pad(vn.getUTCHours()) +
    pad(vn.getUTCMinutes()) +
    pad(vn.getUTCSeconds())
  );
}

function encodeVnpValue(val: string): string {
  return encodeURIComponent(val).replace(/%20/g, "+");
}

function buildSortedSignData(params: Record<string, string>): string {
  const keys = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== undefined && params[k] !== null)
    .sort();
  return keys.map((k) => `${encodeURIComponent(k)}=${encodeVnpValue(params[k])}`).join("&");
}

export function buildVnpayPaymentUrl(input: {
  amountVnd: number;
  txnRef: string;
  orderInfo: string;
  ipAddr: string;
  returnUrl: string;
}): { configured: boolean; url?: string; error?: string } {
  const { tmnCode, hashSecret, configured } = getVnpayCredentials();
  if (!configured) {
    return {
      configured: false,
      error:
        "Chưa cấu hình VNP_TMN_CODE và VNP_HASH_SECRET trong .env.local. Vui lòng đăng ký tại sandbox.vnpayment.vn và thêm 2 biến này.",
    };
  }

  const now = new Date();
  const expire = new Date(now.getTime() + 15 * 60 * 1000);
  const cleanIp = input.ipAddr === "::1" || !input.ipAddr ? "127.0.0.1" : input.ipAddr;

  const params: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: tmnCode,
    vnp_Locale: "vn",
    vnp_CurrCode: "VND",
    vnp_TxnRef: input.txnRef,
    vnp_OrderInfo: input.orderInfo,
    vnp_OrderType: "other",
    vnp_Amount: String(Math.round(input.amountVnd) * 100),
    vnp_ReturnUrl: input.returnUrl,
    vnp_IpAddr: cleanIp,
    vnp_CreateDate: formatVietnamTimestamp(now),
    vnp_ExpireDate: formatVietnamTimestamp(expire),
  };

  const signData = buildSortedSignData(params);
  const secureHash = crypto
    .createHmac("sha512", hashSecret)
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

  return {
    configured: true,
    url: `${VNPAY_SANDBOX_URL}?${signData}&vnp_SecureHash=${secureHash}`,
  };
}

export function verifyVnpaySignature(searchParams: URLSearchParams): {
  valid: boolean;
  params: Record<string, string>;
} {
  const { hashSecret, configured } = getVnpayCredentials();
  const params: Record<string, string> = {};
  let receivedHash = "";

  searchParams.forEach((value, key) => {
    if (key === "vnp_SecureHash") {
      receivedHash = value;
    } else if (key !== "vnp_SecureHashType" && key.startsWith("vnp_")) {
      params[key] = value;
    }
  });

  if (!configured || !receivedHash) {
    return { valid: false, params };
  }

  const signData = buildSortedSignData(params);
  const expectedHash = crypto
    .createHmac("sha512", hashSecret)
    .update(Buffer.from(signData, "utf-8"))
    .digest("hex");

  const bufA = Buffer.from(receivedHash.toLowerCase(), "utf-8");
  const bufB = Buffer.from(expectedHash.toLowerCase(), "utf-8");
  const valid = bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);

  return { valid, params };
}

export function parseVnpayTxnRef(txnRef: string): {
  orderCodes: string[];
  phase: "DEPOSIT_OR_FULL" | "REMAINING_70";
} {
  const [codesRaw = "", phaseFlag = "D"] = txnRef.split("__");
  const orderCodes = codesRaw
    .split(".")
    .map((c) => c.trim())
    .filter(Boolean);
  return {
    orderCodes,
    phase: phaseFlag === "R" ? "REMAINING_70" : "DEPOSIT_OR_FULL",
  };
}

export const VNPAY_RESPONSE_MESSAGES: Record<string, string> = {
  "00": "Giao dịch thành công",
  "07": "Trừ tiền thành công. Giao dịch bị nghi ngờ",
  "09": "Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking",
  "10": "Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần",
  "11": "Đã hết hạn chờ thanh toán",
  "12": "Thẻ/Tài khoản bị khóa",
  "13": "Nhập sai mật khẩu xác thực giao dịch (OTP)",
  "24": "Khách hàng hủy giao dịch",
  "51": "Tài khoản không đủ số dư",
  "65": "Tài khoản vượt quá hạn mức giao dịch trong ngày",
  "75": "Ngân hàng thanh toán đang bảo trì",
  "79": "Nhập sai mật khẩu thanh toán quá số lần quy định",
};
