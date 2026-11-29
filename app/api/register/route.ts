import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { internalEmailFor, registrationSchema } from "@/lib/registration";
import { check } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";

export async function POST(request: Request) {
  const incoming = await request.json().catch(() => null);
  const parsed = registrationSchema.safeParse(incoming);
  if (!parsed.success) return NextResponse.json({ message: "请检查用户名、显示名称和密码格式" }, { status: 400 });

  const requestHeaders = await headers();
  const ip = requestHeaders.get("cf-connecting-ip") ?? undefined;
  const rate = await check({
    bucket: "account-register",
    subject: ip ?? "unknown",
    limit: 5,
    windowSec: 3600,
  });
  if (!rate.ok) return NextResponse.json({ message: "注册操作过于频繁，请稍后再试" }, { status: 429 });

  const verified = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!verified) return NextResponse.json({ message: "安全验证失败，请重新验证" }, { status: 400 });

  const authRequest = new Request(new URL("/api/auth/sign-up/email", request.url), {
    method: "POST",
    headers: request.headers,
    body: JSON.stringify({
      email: internalEmailFor(parsed.data.username),
      name: parsed.data.name || parsed.data.username,
      username: parsed.data.username,
      password: parsed.data.password,
      callbackURL: "/dashboard",
    }),
  });
  const response = await getAuth().handler(authRequest);
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const payload: unknown = await response.clone().json().catch(() => null);
  if (payload && typeof payload === "object" && "user" in payload) {
    const user = (payload as { user?: { email?: string } }).user;
    if (user?.email?.endsWith("@accounts.emergemerge.invalid")) delete user.email;
    return new Response(JSON.stringify(payload), {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  }
  return response;
}
