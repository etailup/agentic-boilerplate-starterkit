---
title: "Ghoststack Full Audit: Prioritized Improvements"
type: refactor
date: 2026-02-04
---

# Ghoststack Full Audit: Prioritized Improvements

## Overview

Comprehensive audit of the Ghoststack boilerplate (Next.js 16 AI micro SaaS starter) covering security, code quality, missing SaaS essentials, DX, and polish. Findings are organized into 4 phases by priority.

---

## Phase 1: Critical Security & Bugs (Fix Before Production)

These issues could cause auth bypasses, data loss, or runtime crashes.

### 1.1 Fix Open Redirect Vulnerability in Auth Flow ✅

**Files:** `app/login/page.tsx`, `app/callback/page.tsx`

The `redirect` query parameter is passed unsanitized. An attacker can craft `/login?redirect=https://evil.com` to hijack users post-auth.

**Fix:** Validate that `redirect` is a relative path starting with `/` and does not contain `//`:

```typescript
// lib/utils.ts (new helper)
export function sanitizeRedirect(redirect: string | null): string {
  if (!redirect || !redirect.startsWith("/") || redirect.startsWith("//")) {
    return "/dashboard"
  }
  return redirect
}
```

Apply in `app/login/page.tsx` and `app/callback/page.tsx`.

### 1.2 Fix Callback Page Auth Flow (Use `exchangeCodeForSession`) ✅

**File:** `app/callback/page.tsx`

Currently calls `getSession()` which only reads local JWT without server verification. Magic links use PKCE flow and require code exchange.

**Fix:** Replace `getSession()` with proper PKCE code exchange:

```typescript
const code = searchParams.get("code")
if (code) {
  const { error } = await supabase.auth.exchangeCodeForSession(code)
}
```

### 1.3 Delete Duplicate Database Query File ✅

**Delete:** `lib/db.ts` (byte-for-byte duplicate of `lib/supabase/db.ts`)

This creates import ambiguity. Only `lib/supabase/db.ts` is referenced in CLAUDE.md.

### 1.4 Restrict Email Send API ✅

**File:** `app/api/email/send/route.ts`

Any authenticated user can send emails to any address — spam vector. Either:
- Restrict recipient to the authenticated user's own email, OR
- Remove the public endpoint entirely and keep email sending server-side only

### 1.5 Add Security Headers ✅

**File:** `next.config.mjs`

Missing all standard security headers:

```javascript
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }]
  },
}
```

---

## Phase 2: Missing SaaS Essentials (Expected in a Paid Boilerplate)

### 2.1 Add Checkout Guards ✅

**File:** `app/api/stripe/checkout/route.ts`

Two bugs:
1. Users can create duplicate subscriptions (no existing subscription check)
2. Returning users create new Stripe customers instead of reusing existing `stripe_customer_id`

**Fix:**
```typescript
// Check for existing subscription
const subscription = await getSubscription(user.id)
if (subscription?.status === "active") {
  return NextResponse.json({ error: "Already subscribed" }, { status: 400 })
}

// Reuse existing Stripe customer
const existingCustomer = subscription?.stripe_customer_id
const sessionParams = existingCustomer
  ? { customer: existingCustomer }
  : { customer_email: user.email! }
```

### 2.2 Validate priceId in Checkout ✅

**File:** `app/api/stripe/checkout/route.ts`

Accept any price ID from client without validation. Validate against `lib/plans.ts`:

```typescript
import { plans } from "@/lib/plans"
const validPriceIds = plans.map(p => p.priceId).filter(Boolean)
if (!validPriceIds.includes(priceId)) {
  return NextResponse.json({ error: "Invalid price" }, { status: 400 })
}
```

### 2.3 Wire Up Subscription Confirmation Email ✅

**File:** `app/api/webhooks/stripe/route.ts`

The `SubscriptionConfirmedEmail` template exists but is never sent. Add to `handleCheckoutCompleted`:

```typescript
import { sendEmail, emailTemplates } from "@/lib/resend"
// After upserting subscription:
const template = emailTemplates.subscriptionConfirmed(userName, planName)
await sendEmail({ to: userEmail, ...template })
```

### 2.4 Implement Account Deletion ✅

**Files:** New `app/api/auth/delete/route.ts`, update `app/dashboard/settings/page.tsx`

The "Delete Account" button exists with no handler. GDPR requires this. Implementation:
1. Create `DELETE /api/auth/delete` route
2. Cancel Stripe subscription if active
3. Delete user data from `subscriptions` and `users` tables (admin client)
4. Call `supabase.auth.admin.deleteUser()`
5. Add confirmation dialog in settings page

### 2.5 Add `not-found.tsx` and `loading.tsx` ✅

**New files:**
- `app/not-found.tsx` — Branded 404 page
- `app/dashboard/loading.tsx` — Skeleton loading state for dashboard navigation

### 2.6 Add Environment Variable Validation ✅

**New file:** `lib/env.ts`

Validate required env vars at startup instead of crashing with unclear errors from `process.env.X!`:

```typescript
function requireEnv(key: string): string {
  const value = process.env[key]
  if (!value) throw new Error(`Missing required environment variable: ${key}`)
  return value
}

export const env = {
  supabaseUrl: requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
  supabaseAnonKey: requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  // ... etc
}
```

### 2.7 Add Basic Test Setup ✅

**New files:** `vitest.config.ts`, `lib/__tests__/plans.test.ts`

Zero tests exist. Add Vitest with at least:
- Unit tests for `lib/plans.ts` helpers
- Unit test for redirect sanitization
- Example API route test for checkout validation

---

## Phase 3: Code Quality & DX Improvements

### 3.1 Fix `.env.example` Issues ✅

**File:** `.env.example`

- Fix typo: "Ghostship" → "Ghoststack" (line 2)
- Add missing `NEXT_PUBLIC_APP_NAME`
- Remove unused `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` or add client-side Stripe usage
- Redact real Supabase project ref from `.mcp.example.json` (`simphqsqrhxaprloflwd` → `YOUR_PROJECT_REF`)

### 3.2 Fix Invalid HTML in Header ✅

**File:** `components/header.tsx`

`<div className="divider">` inside `<ul>` is invalid HTML. Change to `<li>` with divider class.

### 3.3 Fix Sign-Out Inconsistency ✅

**File:** `components/header.tsx`

Header uses client-side `signOut()` while dashboard uses form POST to `/api/auth/signout`. Standardize on the form POST approach (works without JS, more reliable).

### 3.4 Optimize Header Auth Check ✅

**File:** `components/header.tsx`

Currently calls `supabase.auth.getUser()` on every render (network request). Use `onAuthStateChange` listener instead:

```typescript
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    setUser(session?.user ?? null)
    setLoading(false)
  })
  return () => subscription.unsubscribe()
}, [])
```

### 3.5 Extract PageLayout Component ✅

**New file:** `components/page-layout.tsx`

The pattern `min-h-screen flex flex-col bg-base-100` + `<Header />` + `<Footer />` is duplicated across 5+ pages. Extract to a shared component.

### 3.6 Update OpenRouter Model Identifiers ✅

**File:** `lib/openrouter.ts`

Update stale model IDs to current versions. Add an example AI API route (`app/api/ai/chat/route.ts`) demonstrating streaming responses.

### 3.7 Optimize `getCurrentUserWithSubscription()` ✅

**File:** `lib/supabase/db.ts`

Currently makes 3 DB round-trips. Reduce to 2 by joining user + subscription in a single query:

```typescript
const { data } = await supabase
  .from("users")
  .select("*, subscriptions(*)")
  .eq("id", authUser.id)
  .single()
```

### 3.8 Fix Settings Page Direct Query ✅

**File:** `app/dashboard/settings/page.tsx`

Uses `supabase.from("subscriptions")` directly instead of `getSubscription()` from `db.ts`. Refactor to use the centralized query function.

### 3.9 Update CLAUDE.md / AGENTS.md ✅

- Fix `webhook/` → `webhooks/` (plural) in structure diagram
- Add fumadocs documentation system (`content/docs/`, `source.config.ts`, `lib/source.ts`)
- Remove reference to deleted `lib/db.ts` duplicate
- Consider making one file canonical and the other a symlink/reference

---

## Phase 4: Polish & Nice-to-Haves

### 4.1 Add Email Compliance ✅

**Files:** `emails/Welcome.tsx`, `emails/SubscriptionConfirmed.tsx`

- Add unsubscribe link (CAN-SPAM / GDPR)
- Add company address in footer
- Use the existing `styles.footer` that's defined but never used

### 4.2 Add ARIA Attributes to Dropdowns ✅

**File:** `components/header.tsx`

Add `role="menu"`, `role="menuitem"`, `aria-expanded` to dropdown menus for accessibility.

### 4.3 Add Rate Limiting Utilities ✅

**New file:** `lib/rate-limit.ts`

Provide a simple in-memory rate limiter for API routes (the docs reference rate limiting but no implementation exists).

### 4.4 Add Theme Switching ✅

Currently hardcoded to `dracula` theme. Add light/dark toggle with DaisyUI's `data-theme` attribute and persist preference.

### 4.5 Add Image Optimization Config ✅

**File:** `next.config.mjs`

Add `images.remotePatterns` for common avatar providers (Gravatar, GitHub, Google) so users don't hit build errors when adding OAuth.

### 4.6 Expand Component Library ✅

Add commonly needed SaaS components:
- `Button` (wraps DaisyUI btn with loading state)
- `PageLayout` (from 3.5)
- `Avatar` (duplicated in dashboard/settings)
- `LoadingSpinner` (defined locally in callback page)

---

## Summary Table

| Phase | Items | Effort | Impact |
|-------|-------|--------|--------|
| 1. Critical Security | 5 items | ~4 hours | Prevents auth bypasses, spam, XSS |
| 2. SaaS Essentials | 7 items | ~8 hours | Makes it a complete paid boilerplate |
| 3. Code Quality & DX | 9 items | ~6 hours | Cleaner code, better AI-coding DX |
| 4. Polish | 6 items | ~4 hours | Professional finish |

**Total: 27 improvements across 4 phases (~22 hours estimated)**

## References

- `proxy.ts:35` — redirect handling
- `app/login/page.tsx:59` — unsanitized redirect in email redirect URL
- `app/callback/page.tsx:37` — `getSession()` usage
- `app/api/stripe/checkout/route.ts:38` — `user.email!` non-null assertion
- `app/api/webhooks/stripe/route.ts:93-94` — `as unknown as` double-cast
- `app/api/email/send/route.ts` — unrestricted email sending
- `components/header.tsx:75` — invalid `<div>` inside `<ul>`
- `lib/supabase/db.ts` — 3 round-trip query in `getCurrentUserWithSubscription()`
- `.env.example:2` — "Ghostship" typo
- `.mcp.example.json:5` — real Supabase project ref exposed
