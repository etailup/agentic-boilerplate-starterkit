import { NextResponse } from "next/server"
import { createClient, createAdminClient } from "@/lib/supabase/server"
import { getSubscription } from "@/lib/supabase/db"
import { cancelSubscription } from "@/lib/stripe"

/**
 * DELETE /api/auth/delete
 * Permanently delete the authenticated user's account.
 * Cancels Stripe subscription, removes DB records, and deletes auth user.
 */
export async function DELETE() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      )
    }

    // Cancel Stripe subscription if active
    const subscription = await getSubscription(user.id)
    if (subscription?.stripe_subscription_id && subscription.status === "active") {
      try {
        await cancelSubscription(subscription.stripe_subscription_id)
      } catch (stripeError) {
        console.error("Failed to cancel Stripe subscription:", stripeError)
      }
    }

    // Delete user data using admin client (bypasses RLS)
    const admin = createAdminClient()

    await admin.from("subscriptions").delete().eq("user_id", user.id)
    await admin.from("users").delete().eq("id", user.id)

    // Delete auth user
    const { error } = await admin.auth.admin.deleteUser(user.id)
    if (error) {
      console.error("Failed to delete auth user:", error)
      return NextResponse.json(
        { error: "Failed to delete account" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Account deletion error:", error)
    return NextResponse.json(
      { error: "Failed to delete account" },
      { status: 500 }
    )
  }
}
