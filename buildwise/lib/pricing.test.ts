import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  buildQuotes,
  cityForPincode,
  createProject,
  estimateProject,
  fundMobilisation,
  publishProject,
  clearSelection,
  selectQuote,
  signWorkOrder,
  splitSettlement,
  validateRequirement,
  type RequirementInput,
} from "./pricing.ts"

const apartment: RequirementInput = {
  projectType: "INTERIOR_DESIGN",
  propertyType: "APARTMENT_FLAT",
  pincode: "560001",
  totalAreaSqft: 1200,
  numFloors: 1,
  rooms: { bedrooms: 3, bathrooms: 2, kitchens: 1, living: 1 },
  expectedStart: "WITHIN_1_MONTH",
  finishTier: "STANDARD",
  brandOverrides: {},
  hasDrawings: true,
  layoutFileNames: ["floor-plan.pdf"],
  requestDrawings: false,
  notes: "",
}

describe("city rate card", () => {
  it("maps a Bengaluru pincode and prices a standard interior", () => {
    assert.equal(cityForPincode("560038")?.name, "Bengaluru")
    const estimate = estimateProject(apartment)
    assert.equal(estimate.cityName, "Bengaluru")
    assert.equal(estimate.ratePerSqft, 1950)
    assert.equal(estimate.point, 2_340_000)
    assert.equal(estimate.min, 2_199_600)
    assert.equal(estimate.max, 2_480_400)
    assert.equal(estimate.materialAmount, 1_521_000)
    assert.equal(estimate.laborAmount, 819_000)
    assert.equal(estimate.durationMinDays, 55)
    assert.equal(estimate.durationMaxDays, 69)
    assert.equal(
      estimate.boq.reduce((sum, line) => sum + line.estSubtotal, 0),
      estimate.point,
    )
    const flooring = estimate.boq.find((line) => line.category === "Flooring")
    assert.equal(flooring?.estQty, 1320)
    assert.equal(flooring?.brand, "Kajaria")
  })

  it("uses the national average when the pincode is outside the rate card", () => {
    assert.equal(cityForPincode("641001")?.name, "Other cities")
    assert.equal(cityForPincode("56"), null)
    const estimate = estimateProject({ ...apartment, pincode: "641001" })
    assert.equal(estimate.ratePerSqft, 1650)
  })

  it("keeps basic below standard and standard below premium", () => {
    const basic = estimateProject({ ...apartment, finishTier: "BASIC" }).point
    const standard = estimateProject({ ...apartment, finishTier: "STANDARD" }).point
    const premium = estimateProject({ ...apartment, finishTier: "PREMIUM_LUXURY" }).point
    assert.ok(basic < standard)
    assert.ok(standard < premium)
    assert.equal(basic, 1_825_200)
    assert.equal(premium, 3_790_800)
  })

  it("raises the rate when a higher brand is specified", () => {
    const estimate = estimateProject({
      ...apartment,
      brandOverrides: { tiles: "Kajaria Eternity" },
    })
    assert.equal(estimate.ratePerSqft, 1979)
    assert.equal(estimate.boq.find((line) => line.category === "Flooring")?.brand, "Kajaria Eternity")
  })

  it("prices civil work per square foot and adds a small factor from the third floor", () => {
    const two = estimateProject({
      ...apartment,
      projectType: "CIVIL_CONSTRUCTION",
      pincode: "400001",
      totalAreaSqft: 1000,
      numFloors: 2,
    })
    const three = estimateProject({
      ...apartment,
      projectType: "CIVIL_CONSTRUCTION",
      pincode: "400001",
      totalAreaSqft: 1000,
      numFloors: 3,
    })
    assert.equal(two.ratePerSqft, 2842)
    assert.equal(two.point, 2_842_000)
    assert.equal(three.ratePerSqft, 2956)
  })

  it("rejects an area that is too small", () => {
    const errors = validateRequirement({ ...apartment, totalAreaSqft: 40 })
    assert.equal(errors.totalAreaSqft, "Enter the area in square feet, above 50.")
    assert.throws(() => estimateProject({ ...apartment, totalAreaSqft: 40 }))
  })
})

describe("bids and wallet", () => {
  it("marks one lowest complete bid and keeps milestone totals exact", () => {
    const estimate = estimateProject(apartment)
    const quotes = buildQuotes(apartment, estimate)
    assert.equal(quotes.length, 3)
    assert.equal(quotes.filter((quote) => quote.isL1).length, 1)
    assert.equal(quotes.find((quote) => quote.isL1)?.id, "lean")
    for (const quote of quotes) {
      assert.equal(quote.subtotal + quote.gst, quote.total)
      assert.equal(
        quote.milestones.reduce((sum, stage) => sum + stage.gross, 0),
        quote.total,
      )
      assert.equal(
        quote.milestones.reduce((sum, stage) => sum + stage.pct, 0),
        100,
      )
      assert.equal(
        quote.lineItems.reduce((sum, line) => sum + line.estSubtotal, 0),
        quote.subtotal,
      )
    }
  })

  it("splits a one lakh release at 1% plus GST on the fee", () => {
    assert.deepEqual(splitSettlement(100_000), {
      gross: 100_000,
      fee: 1_000,
      gst: 180,
      net: 98_820,
    })
  })

  it("moves a project from estimate to a funded mobilisation", () => {
    const drafted = createProject(apartment, "project-1")
    const published = publishProject(drafted)
    const chosen = selectQuote(published, "benchmark")
    const cleared = clearSelection(chosen)
    assert.equal(cleared.status, "QUOTES_RECEIVED")
    const signed = signWorkOrder(selectQuote(cleared, "benchmark"), "Asha Menon", "2026-12-08T09:00:00.000Z")
    const funded = fundMobilisation(signed)
    assert.equal(funded.status, "IN_PROGRESS")
    assert.equal(funded.selectedQuoteId, "benchmark")
    assert.deepEqual(funded.fundedStageNos, [1])
    assert.equal(fundMobilisation(funded), funded)
  })
})
