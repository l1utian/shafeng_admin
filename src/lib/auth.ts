import { createHmac } from "crypto";

// 简单的签名 token，避免额外存储；生产环境可改为更安全的方案
const secret = process.env.AUTH_SECRET ?? "dev-only-secret";

export type TokenPayload = {
  id: number;
  userName: string;
  phone: string;
  ts: number;
};

export function signToken(payload: TokenPayload): string {
  const data = JSON.stringify(payload);
  const sig = createHmac("sha256", secret).update(data).digest("hex");
  return Buffer.from(`${data}.${sig}`).toString("base64url");
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const lastDot = decoded.lastIndexOf(".");
    if (lastDot === -1) return null;
    const data = decoded.slice(0, lastDot);
    const sig = decoded.slice(lastDot + 1);
    const expected = createHmac("sha256", secret).update(data).digest("hex");
    if (expected !== sig) return null;
    return JSON.parse(data) as TokenPayload;
  } catch {
    return null;
  }
}
