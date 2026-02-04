import { describe, it, expect } from "vitest"
import { sanitizeRedirect } from "../utils"

describe("sanitizeRedirect", () => {
  it("returns /dashboard for null", () => {
    expect(sanitizeRedirect(null)).toBe("/dashboard")
  })

  it("returns /dashboard for empty string", () => {
    expect(sanitizeRedirect("")).toBe("/dashboard")
  })

  it("allows valid relative paths", () => {
    expect(sanitizeRedirect("/dashboard")).toBe("/dashboard")
    expect(sanitizeRedirect("/dashboard/settings")).toBe("/dashboard/settings")
    expect(sanitizeRedirect("/pricing")).toBe("/pricing")
  })

  it("blocks absolute URLs (open redirect)", () => {
    expect(sanitizeRedirect("https://evil.com")).toBe("/dashboard")
    expect(sanitizeRedirect("http://evil.com")).toBe("/dashboard")
  })

  it("blocks protocol-relative URLs", () => {
    expect(sanitizeRedirect("//evil.com")).toBe("/dashboard")
    expect(sanitizeRedirect("//evil.com/path")).toBe("/dashboard")
  })

  it("blocks paths not starting with /", () => {
    expect(sanitizeRedirect("evil.com")).toBe("/dashboard")
    expect(sanitizeRedirect("javascript:alert(1)")).toBe("/dashboard")
  })
})
