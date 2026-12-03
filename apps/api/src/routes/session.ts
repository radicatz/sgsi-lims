// Session routes (spec 14.2, Session). Sign-in passes through here so failed attempts can be counted per account and the
// account locked (App screens: Sign in, Locked; Configuration, Security). Supabase Auth checks the password itself.
import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { ForgotBody, SetPasswordBody, SignInBody, passwordProblem, type Me } from "@sgsi/shared";
import { admin, authClient } from "../supabase";
import { asUser, getSetting, sql, system } from "../db";
import { authenticate, authenticateForPassword, forgetToken } from "../auth";
import { env } from "../env";
import { clientDocSetting } from "../client-doc";

interface Security { lock_after_attempts: number; lock_minutes: number; idle_sign_out_minutes: number; warn_before_seconds: number; reset_link_minutes?: number; invite_days?: number;
  min_password_length: number; require_letter_and_number: boolean; require_special_character: boolean; forbid_email_in_password: boolean }

const session = (s: { access_token: string; refresh_token: string; expires_at?: number | undefined }) =>
  ({ accessToken: s.access_token, refreshToken: s.refresh_token, expiresAt: s.expires_at ?? null });

/** Count one failed attempt on an account (App plan open point 1: the run counts within the window; the last one locks). Returns the lock time when this attempt locked it. */
async function countFailure(p: { id: string; status: string; failed_attempts: number | null; failed_since: Date | string | null }, sec: Security, screen: string, requestId: string): Promise<Date | null> {
  const fresh = !p.failed_since || Date.now() - new Date(p.failed_since).getTime() > sec.lock_minutes * 60_000;
  const n = fresh ? 1 : (p.failed_attempts ?? 0) + 1, since = fresh ? new Date() : new Date(p.failed_since!);
  const lock = n >= sec.lock_after_attempts ? new Date(Date.now() + sec.lock_minutes * 60_000) : null;
  await system({ requestId, screen }, (tx) => tx`update profiles set failed_attempts = ${lock ? 0 : n}, failed_since = ${lock ? null : since}, locked_until = ${lock}, status = ${lock ? "locked" : p.status} where id = ${p.id}`);
  return lock;
}

export async function sessionRoutes(app: FastifyInstance) {
  const r = app.withTypeProvider<ZodTypeProvider>();

  r.post("/auth/sign-in", { schema: { body: SignInBody }, config: { rateLimit: { max: 20, timeWindow: "1 minute" } } }, async (req, reply) => {
    const { email, password } = req.body;
    const sec = await getSetting<Security>("security");
    const meta = { requestId: req.id, screen: "Sign in" };
    const [p] = await sql`select id, status, failed_attempts, failed_since, locked_until from profiles where email = ${email}`;
    const tz = env.LAB_TIMEZONE;
    const lockedText = (until: Date) => `Try again at ${until.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz })}, or reset your password.`;
    if (p?.locked_until && new Date(p.locked_until) > new Date())
      return reply.code(423).send({ code: "locked", title: "Too many failed attempts", text: lockedText(new Date(p.locked_until)), until: new Date(p.locked_until).toISOString() });
    if (p && (p.status === "inactive" || p.status === "invited"))
      return reply.code(403).send(p.status === "invited" ? { code: "account_inactive", title: "This account is not set up yet", text: "Open the invite link to set your password first." }
        : { code: "account_inactive", title: "This account is inactive", text: "Ask your Superadmin to activate it." });

    const { data, error } = await authClient().auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      if (p) {
        const lock = await countFailure(p as never, sec, meta.screen, req.id);
        if (lock) return reply.code(423).send({ code: "locked", title: "Too many failed attempts", text: lockedText(lock), until: lock.toISOString() });
      }
      return reply.code(401).send({ code: "wrong_credentials", title: "The email or password is not correct.", text: "Check both and try again." });
    }
    await system(meta, (tx) => tx`update profiles set failed_attempts = 0, failed_since = null, locked_until = null, last_sign_in_at = now(),
                                   status = case when status = 'locked' then 'active' else status end where id = ${data.user.id}`);
    return session(data.session);
  });

  r.post("/auth/refresh", { schema: { body: z.object({ refreshToken: z.string().min(10) }) } }, async (req, reply) => {
    const { data, error } = await authClient().auth.refreshSession({ refresh_token: req.body.refreshToken });
    if (error || !data.session) return reply.code(401).send({ code: "session_expired", text: "Your session has ended. Sign in again." });
    return session(data.session);
  });

  r.post("/auth/forgot", { schema: { body: ForgotBody }, config: { rateLimit: { max: 5, timeWindow: "1 minute" } } }, async (req, reply) => {
    // Always the same answer, so the form does not reveal which emails have accounts.
    await authClient().auth.resetPasswordForEmail(req.body.email, { redirectTo: `${env.WEB_ORIGIN}/set-password?kind=reset` });
    return reply.code(204).send();
  });

  r.post("/auth/set-password", { schema: { body: SetPasswordBody }, preHandler: authenticateForPassword }, async (req, reply) => {
    const sec = await getSetting<Security>("security");
    const problem = passwordProblem(req.body.password, sec, req.user!.email);
    if (problem) return reply.code(422).send({ code: "weak_password", field: "password", text: problem });
    const [before] = await sql`select status from profiles where id = ${req.user!.userId}`;
    const { error } = await admin.auth.admin.updateUserById(req.user!.userId, { password: req.body.password });
    if (error) return reply.code(422).send({ code: "weak_password", field: "password", text: error.message });
    await system({ requestId: req.id, screen: "Set password" }, (tx) =>
      tx`update profiles set status = 'active', failed_attempts = 0, failed_since = null, locked_until = null, password_changed_at = now() where id = ${req.user!.userId} and status in ('invited','locked','active')`);
    // Setting the password ends the person's sessions in Supabase Auth, the link's session included (its refresh token is dead at once;
    // where tokens are checked by Auth, as on self-hosted, the access token too). So a fresh session with the new password goes back,
    // and the invite page goes straight in with it (Self_Hosted_Supabase.md s5, Dec 2, 2026). After a reset the person signs in again
    // themselves (App plan 3.4), so no session is made.
    forgetToken(req.headers.authorization!.slice(7));
    if (before?.status !== "invited") return reply.code(204).send();
    const { data } = await authClient().auth.signInWithPassword({ email: req.user!.email, password: req.body.password });
    return data.session ? session(data.session) : reply.code(204).send();
  });

  r.post("/auth/sign-out", { preHandler: authenticate }, async (req, reply) => {
    const token = req.headers.authorization!.slice(7);
    forgetToken(token);
    // this device only: the person's other sessions stay signed in (Frames coverage check, decision A-6)
    await admin.auth.admin.signOut(token, "local").catch(() => undefined);
    return reply.code(204).send();
  });

  r.get("/me", { preHandler: authenticate }, async (req): Promise<Me> => {
    // the two settings and the profile queries are independent, so they run at the same time
    const [sec, tz, doc, mine] = await Promise.all([getSetting<Security>("security"), getSetting<string>("timezone"), clientDocSetting(),
      asUser(req.user!, { requestId: req.id }, async (tx) => {
        const [p] = await tx`select id, email, full_name, title, prefs, password_changed_at from profiles where id = auth.uid()`;
        const roles = await tx`select r.code from user_roles ur join roles r on r.id = ur.role_id where ur.user_id = auth.uid() order by r.sort_order`;
        const [n] = await tx`select count(*)::int as unread from notifications where user_id = auth.uid() and read_at is null`;
        return { p: p!, roles, unread: n!.unread as number };
      })]);
    return { id: mine.p.id, email: mine.p.email, fullName: mine.p.full_name, title: mine.p.title, roles: mine.roles.map((x) => x.code as string),
      permissions: req.user!.permissions, prefs: mine.p.prefs ?? {}, unread: mine.unread, passwordChangedAt: mine.p.password_changed_at ?? null,
      settings: { timezone: tz ?? env.LAB_TIMEZONE, idleSignOutMinutes: sec.idle_sign_out_minutes, warnBeforeSeconds: sec.warn_before_seconds,
        clientDocument: { mode: doc.mode, title: doc.title, terms: doc.terms } } };
  });

  r.patch("/me", { preHandler: authenticate, schema: { body: z.object({ fullName: z.string().trim().min(2).optional(), prefs: z.record(z.unknown()).optional() }) } }, async (req, reply) => {
    await asUser(req.user!, { requestId: req.id, screen: "Profile" }, (tx) =>
      tx`update profiles set full_name = coalesce(${req.body.fullName ?? null}, full_name),
                             prefs = prefs || ${sql.json((req.body.prefs ?? {}) as never)} where id = auth.uid()`);
    return reply.code(204).send();
  });

  // Change password (App plan section 6): the current password is checked with Supabase Auth (a wrong one counts as a failed attempt, as at sign-in), then the Security rules, then it is set
  r.post("/me/password", { preHandler: authenticate, config: { rateLimit: { max: 10, timeWindow: "1 minute" } }, schema: { body: z.object({ current: z.string().min(1, "Enter your current password."), password: z.string().min(1).max(200) }) } }, async (req, reply) => {
    const sec = await getSetting<Security>("security");
    const [p] = await sql`select id, email, status, failed_attempts, failed_since, locked_until from profiles where id = ${req.user!.userId}`;
    if (!p) return reply.code(404).send({ code: "not_found", text: "This account was not found." });
    if (p.locked_until && new Date(p.locked_until) > new Date()) return reply.code(423).send({ code: "locked", title: "Too many failed attempts", text: "Try again later, or reset your password from the sign-in page." });
    const { error } = await authClient().auth.signInWithPassword({ email: p.email as string, password: req.body.current });
    if (error) {
      const lock = await countFailure(p as never, sec, "Profile", req.id);
      return lock ? reply.code(423).send({ code: "locked", title: "Too many failed attempts", text: "Your account is locked. Try again later, or reset your password from the sign-in page." })
        : reply.code(422).send({ code: "wrong_current", field: "current", text: "The current password is not correct." });
    }
    const problem = passwordProblem(req.body.password, sec, p.email as string);
    if (problem) return reply.code(422).send({ code: "weak_password", field: "password", text: problem });
    if (req.body.password === req.body.current) return reply.code(422).send({ code: "same_password", field: "password", text: "Choose a password you have not used just now." });
    const { error: e2 } = await admin.auth.admin.updateUserById(req.user!.userId, { password: req.body.password });
    if (e2) return reply.code(422).send({ code: "weak_password", field: "password", text: e2.message });
    await system({ requestId: req.id, screen: "Profile" }, (tx) => tx`update profiles set password_changed_at = now(), failed_attempts = 0, failed_since = null where id = ${req.user!.userId}`);
    return reply.code(204).send();
  });

  r.get("/auth/rules", async () => {
    const sec = await getSetting<Security>("security");
    return { minPasswordLength: sec.min_password_length, requireLetterAndNumber: sec.require_letter_and_number, requireSpecialCharacter: sec.require_special_character,
      resetLinkMinutes: sec.reset_link_minutes ?? 60, inviteDays: sec.invite_days ?? 7 };
  });

  // Set password (App plan 3.4): who the link is for, and for an invite who added the person (from the audit log's insert of the profile; no name when none)
  r.get("/auth/link-info", { preHandler: authenticateForPassword }, async (req) => {
    const id = req.user!.userId;
    const [p] = await sql`select email, full_name, status from profiles where id = ${id}`;
    const roles = await sql`select r.code from user_roles ur join roles r on r.id = ur.role_id where ur.user_id = ${id} order by r.sort_order`;
    const [by] = await sql`select actor_name from audit_log where table_name = 'profiles' and record_id = ${id} and action = 'insert' and actor is not null and actor <> ${id}::uuid order by at desc limit 1`;
    return { email: (p?.email as string) ?? req.user!.email, fullName: (p?.full_name as string | null) ?? null, invited: p?.status === "invited",
      roles: roles.map((x) => x.code as string), invitedBy: (by?.actor_name as string | null) ?? null };
  });
}
