import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createCheckoutSession } from "@/lib/stripe"
import { plans } from "@/lib/plans"
import { getSubscription } from "@/lib/supabase/db"

/**
 * POST /api/stripe/checkout
 * Create a Stripe Checkout session for subscription
 */
export async function POST(request: NextRequest) {
  try {
    const { priceId } = await request.json()

    if (!priceId) {
      return NextResponse.json(
        { error: "Price ID is required" },
        { status: 400 }
      )
    }

    // Validate priceId against configured plans
    const validPriceIds = plans.map(p => p.priceId).filter(Boolean)
    if (!validPriceIds.includes(priceId)) {
      return NextResponse.json(
        { error: "Invalid price" },
        { status: 400 }
      )
    }

    // Get current user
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

    // Check for existing active subscription
    const subscription = await getSubscription(user.id)
    if (subscription?.status === "active") {
      return NextResponse.json(
        { error: "Already subscribed. Manage your subscription from settings." },
        { status: 400 }
      )
    }

    // Reuse existing Stripe customer if available
    const existingCustomer = subscription?.stripe_customer_id

    // Create checkout session
    const session = await createCheckoutSession({
      priceId,
      userId: user.id,
      userEmail: user.email!,
      ...(existingCustomer ? { customerId: existingCustomer } : {}),
    })

    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error("Checkout error:", error)
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    )
  }
}
