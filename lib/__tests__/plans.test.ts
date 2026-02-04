import { describe, it, expect } from "vitest"
import { plans, getPlanByPriceId, getPlanName, getPlanById, getPaidPlans } from "../plans"

describe("plans", () => {
  it("has at least one plan", () => {
    expect(plans.length).toBeGreaterThan(0)
  })

  it("has a free plan", () => {
    const free = plans.find(p => p.id === "free")
    expect(free).toBeDefined()
    expect(free!.price).toBe(0)
    expect(free!.priceId).toBeNull()
  })

  it("all plans have required fields", () => {
    for (const plan of plans) {
      expect(plan.id).toBeTruthy()
      expect(plan.name).toBeTruthy()
      expect(plan.description).toBeTruthy()
      expect(plan.features.length).toBeGreaterThan(0)
      expect(plan.cta).toBeTruthy()
      expect(plan.ctaLink).toBeTruthy()
    }
  })
})

describe("getPlanByPriceId", () => {
  it("returns free plan for null priceId", () => {
    const plan = getPlanByPriceId(null)
    expect(plan?.id).toBe("free")
  })

  it("returns undefined for unknown priceId", () => {
    const plan = getPlanByPriceId("price_nonexistent")
    expect(plan).toBeUndefined()
  })
})

describe("getPlanName", () => {
  it("returns plan name for null (free)", () => {
    expect(getPlanName(null)).toBe("Free")
  })

  it("defaults to Pro for unknown priceId", () => {
    expect(getPlanName("price_unknown")).toBe("Pro")
  })
})

describe("getPlanById", () => {
  it("finds plan by id", () => {
    expect(getPlanById("pro")?.name).toBe("Pro")
  })

  it("returns undefined for unknown id", () => {
    expect(getPlanById("nonexistent")).toBeUndefined()
  })
})

describe("getPaidPlans", () => {
  it("excludes free plans", () => {
    const paid = getPaidPlans()
    for (const plan of paid) {
      expect(plan.price).toBeGreaterThan(0)
    }
  })

  it("returns at least one paid plan", () => {
    expect(getPaidPlans().length).toBeGreaterThan(0)
  })
})
