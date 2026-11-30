import { cookies } from "next/headers";
import { createSession, upsertUser } from "@/lib/auth";
import { exchangeCode, OAUTH_COOKIE, OAUTH_COOKIE_PATH } from "@/lib/google-oauth";

// Google 登入完成後導回：驗證 state、換 token、建立或更新使用者，再發登入 Cookie。
export async function GET(request: Request) {
  const url = new URL(request.url);
  const fail = (reason: string) => Response.redirect(new URL(`/?login_error=${reason}`, url), 302);

  const store = await cookies();
  const raw = store.get(OAUTH_COOKIE)?.value;
  store.delete({ name: OAUTH_COOKIE, path: OAUTH_COOKIE_PATH });
  if (url.searchParams.get("error")) return fail("cancelled");

  let saved: { state?: string; verifier?: string } = {};
  try {
    saved = raw ? JSON.parse(raw) : {};
  } catch {}
  const code = url.searchParams.get("code");
  if (!code || !saved.state || !saved.verifier || url.searchParams.get("state") !== saved.state) return fail("state");

  try {
    const profile = await exchangeCode(request, code, saved.verifier);
    const user = await upsertUser(profile);
    if (!user) return fail("google");
    await createSession(user._id);
    return Response.redirect(new URL("/", url), 302);
  } catch (e) {
    console.error("[auth/callback/google]", e);
    return fail("google");
  }
}
