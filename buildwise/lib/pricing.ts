/**
 * City rate card for the Buildwise pilot.
 * Figures are indicative benchmarks so a homeowner can see a range before a site visit.
 * They are not a substitute for a contractor's bill of quantities.
 */

export const PLATFORM_FEE_PCT = 1
export const DEMO_OTP = "482916"

export const PROJECT_TYPES = [
  "CIVIL_CONSTRUCTION",
  "INTERIOR_DESIGN",
  "RENOVATION",
  "MEP_HVAC",
] as const

export const PROPERTY_TYPES = [
  "RESIDENTIAL_HOUSE",
  "APARTMENT_FLAT",
  "OFFICE_COMMERCIAL",
  "RETAIL_SHOP",
] as const

export const FINISH_TIERS = ["BASIC", "STANDARD", "PREMIUM_LUXURY"] as const

export const START_WINDOWS = [
  "IMMEDIATE",
  "WITHIN_1_MONTH",
  "ONE_TO_THREE_MONTHS",
  "FLEXIBLE",
] as const

export const BRAND_KEYS = ["cement", "tiles", "paint", "wires", "kitchen"] as const

export type ProjectType = (typeof PROJECT_TYPES)[number]
export type PropertyType = (typeof PROPERTY_TYPES)[number]
export type FinishTier = (typeof FINISH_TIERS)[number]
export type StartWindow = (typeof START_WINDOWS)[number]
export type BrandKey = (typeof BRAND_KEYS)[number]

export type Rooms = {
  bedrooms: number
  bathrooms: number
  kitchens: number
  living: number
}

export type RequirementInput = {
  projectType: ProjectType
  propertyType: PropertyType
  pincode: string
  totalAreaSqft: number
  numFloors: number
  rooms: Rooms
  expectedStart: StartWindow
  finishTier: FinishTier
  brandOverrides: Partial<Record<BrandKey, string>>
  hasDrawings: boolean
  layoutFileNames: string[]
  requestDrawings: boolean
  notes: string
}

export type BoqLine = {
  category: string
  brand: string
  estQty: number
  unit: string
  estSubtotal: number
}

export type Estimate = {
  cityId: string
  cityName: string
  ratePerSqft: number
  point: number
  min: number
  max: number
  materialAmount: number
  laborAmount: number
  materialPct: number
  durationMinDays: number
  durationMaxDays: number
  boq: BoqLine[]
  disclaimer: string
}

export type MilestonePlan = {
  stageNo: number
  title: string
  pct: number
  gross: number
}

export type Quote = {
  id: string
  title: string
  stance: string
  summary: string
  subtotal: number
  gst: number
  total: number
  completionDays: number
  warrantyMonths: number
  exclusions: string
  isL1: boolean
  lineItems: BoqLine[]
  milestones: MilestonePlan[]
}

export type ProjectStatus =
  | "DRAFT"
  | "QUOTES_RECEIVED"
  | "CONTRACTOR_SELECTED"
  | "WORK_ORDER_SIGNED"
  | "IN_PROGRESS"

export type Project = {
  id: string
  createdAt: string
  input: RequirementInput
  status: ProjectStatus
  quotes: Quote[]
  selectedQuoteId: string | null
  siteVisitQuoteIds: string[]
  signedName: string | null
  signedAt: string | null
  fundedStageNos: number[]
}

export type FieldErrors = Partial<Record<string, string>>

type City = {
  id: string
  name: string
  prefixes: string[]
  interiorStandard: number
}

const CITIES: City[] = [
  { id: "mumbai", name: "Mumbai", prefixes: ["400", "401", "421"], interiorStandard: 2450 },
  { id: "delhi", name: "Delhi", prefixes: ["110"], interiorStandard: 2100 },
  { id: "gurugram", name: "Gurugram", prefixes: ["122"], interiorStandard: 2150 },
  { id: "noida", name: "Noida", prefixes: ["201"], interiorStandard: 1900 },
  { id: "bengaluru", name: "Bengaluru", prefixes: ["560"], interiorStandard: 1950 },
  { id: "chennai", name: "Chennai", prefixes: ["600"], interiorStandard: 1750 },
  { id: "hyderabad", name: "Hyderabad", prefixes: ["500"], interiorStandard: 1700 },
  { id: "pune", name: "Pune", prefixes: ["411"], interiorStandard: 1850 },
  { id: "kolkata", name: "Kolkata", prefixes: ["700"], interiorStandard: 1600 },
  { id: "ahmedabad", name: "Ahmedabad", prefixes: ["380"], interiorStandard: 1550 },
  { id: "jaipur", name: "Jaipur", prefixes: ["302"], interiorStandard: 1450 },
  { id: "lucknow", name: "Lucknow", prefixes: ["226"], interiorStandard: 1400 },
  { id: "chandigarh", name: "Chandigarh", prefixes: ["160"], interiorStandard: 1600 },
  { id: "kochi", name: "Kochi", prefixes: ["682"], interiorStandard: 1680 },
  { id: "indore", name: "Indore", prefixes: ["452"], interiorStandard: 1420 },
]

const OTHER_CITY: City = {
  id: "other",
  name: "Other cities",
  prefixes: [],
  interiorStandard: 1650,
}

const TYPE_FACTOR: Record<ProjectType, number> = {
  INTERIOR_DESIGN: 1,
  RENOVATION: 0.62,
  CIVIL_CONSTRUCTION: 1.16,
  MEP_HVAC: 0.28,
}

const TIER_FACTOR: Record<FinishTier, number> = {
  BASIC: 0.78,
  STANDARD: 1,
  PREMIUM_LUXURY: 1.62,
}

const PROPERTY_FACTOR: Record<PropertyType, number> = {
  APARTMENT_FLAT: 1,
  RESIDENTIAL_HOUSE: 1.06,
  OFFICE_COMMERCIAL: 1.14,
  RETAIL_SHOP: 0.94,
}

const MATERIAL_PCT: Record<ProjectType, number> = {
  INTERIOR_DESIGN: 0.65,
  RENOVATION: 0.55,
  CIVIL_CONSTRUCTION: 0.6,
  MEP_HVAC: 0.72,
}

const TIER_RANK: Record<FinishTier, number> = {
  BASIC: 0,
  STANDARD: 1,
  PREMIUM_LUXURY: 2,
}

export const TIER_BRANDS: Record<FinishTier, Record<BrandKey, string>> = {
  BASIC: {
    cement: "Ambuja",
    tiles: "Orientbell",
    paint: "Berger Easy Clean",
    wires: "Finolex",
    kitchen: "Local modular",
  },
  STANDARD: {
    cement: "UltraTech",
    tiles: "Kajaria",
    paint: "Asian Paints",
    wires: "Polycab",
    kitchen: "Sleek",
  },
  PREMIUM_LUXURY: {
    cement: "UltraTech Premium",
    tiles: "Kajaria Eternity",
    paint: "Asian Paints Royale",
    wires: "Havells",
    kitchen: "Hettich hardware",
  },
}

export const PROJECT_TYPE_COPY: Record<ProjectType, { title: string; detail: string }> = {
  CIVIL_CONSTRUCTION: { title: "Civil construction", detail: "New structure" },
  INTERIOR_DESIGN: { title: "Interior design", detail: "Full home fit-out" },
  RENOVATION: { title: "Renovation", detail: "Repair and redo" },
  MEP_HVAC: { title: "MEP / HVAC", detail: "Electrical, plumbing, cooling" },
}

export const PROPERTY_COPY: Record<PropertyType, string> = {
  RESIDENTIAL_HOUSE: "Independent house",
  APARTMENT_FLAT: "Apartment",
  OFFICE_COMMERCIAL: "Office",
  RETAIL_SHOP: "Retail shop",
}

export const TIER_COPY: Record<FinishTier, { title: string; detail: string }> = {
  BASIC: { title: "Basic", detail: "Durable finishes, fewer custom items" },
  STANDARD: { title: "Standard", detail: "The city benchmark" },
  PREMIUM_LUXURY: { title: "Premium", detail: "Specified brands and finer finishes" },
}

export const START_COPY: Record<StartWindow, string> = {
  IMMEDIATE: "Immediate",
  WITHIN_1_MONTH: "Within a month",
  ONE_TO_THREE_MONTHS: "1–3 months",
  FLEXIBLE: "Flexible",
}

export const BRAND_LABEL: Record<BrandKey, string> = {
  cement: "Cement",
  tiles: "Tiles",
  paint: "Paint",
  wires: "Wires",
  kitchen: "Kitchen",
}

export const STATUS_COPY: Record<ProjectStatus, string> = {
  DRAFT: "Estimate ready",
  QUOTES_RECEIVED: "Bids ready",
  CONTRACTOR_SELECTED: "Bid selected",
  WORK_ORDER_SIGNED: "Work order signed",
  IN_PROGRESS: "Mobilisation funded",
}

export function cityForPincode(pincode: string): City | null {
  const digits = pincode.replace(/\D/g, "")
  if (digits.length < 3) return null
  return CITIES.find((city) => city.prefixes.some((prefix) => digits.startsWith(prefix))) ?? OTHER_CITY
}

export function validateMobile(mobile: string) {
  return /^[6-9]\d{9}$/.test(mobile)
}

export function validateName(name: string) {
  const trimmed = name.trim()
  return trimmed.length >= 2 && trimmed.length <= 80
}

export function validateRequirement(input: RequirementInput): FieldErrors {
  const errors: FieldErrors = {}
  if (!PROJECT_TYPES.includes(input.projectType)) errors.projectType = "Choose a type of work."
  if (!PROPERTY_TYPES.includes(input.propertyType)) errors.propertyType = "Choose the property."
  if (!/^[1-8]\d{5}$/.test(input.pincode)) errors.pincode = "Enter a 6-digit Indian pincode."
  if (!Number.isInteger(input.totalAreaSqft) || input.totalAreaSqft <= 50 || input.totalAreaSqft > 100000) {
    errors.totalAreaSqft = "Enter the area in square feet, above 50."
  }
  if (
    input.projectType === "CIVIL_CONSTRUCTION" &&
    (!Number.isInteger(input.numFloors) || input.numFloors < 1 || input.numFloors > 10)
  ) {
    errors.numFloors = "Enter between 1 and 10 floors."
  }
  if (!START_WINDOWS.includes(input.expectedStart)) errors.expectedStart = "Choose when you want to start."
  if (!FINISH_TIERS.includes(input.finishTier)) errors.finishTier = "Choose a finish tier."
  if (input.notes.length > 500) errors.notes = "Keep notes to 500 characters."
  if (input.layoutFileNames.length > 5) errors.layoutFileNames = "Attach up to 5 files."
  const rooms = input.rooms
  if (
    !rooms ||
    [rooms.bedrooms, rooms.bathrooms, rooms.kitchens, rooms.living].some(
      (count) => !Number.isInteger(count) || count < 0 || count > 20,
    )
  ) {
    errors.rooms = "Room counts must be between 0 and 20."
  }
  return errors
}

export function rupees(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(value))
}

export function rupeesInLakhs(value: number) {
  const amount = Math.round(value)
  const sign = amount < 0 ? "−" : ""
  const abs = Math.abs(amount)
  if (abs >= 10_000_000) return `${sign}₹${(abs / 10_000_000).toFixed(2)} Cr`
  if (abs >= 100_000) return `${sign}₹${(abs / 100_000).toFixed(2)} Lakh`
  return `${sign}${rupees(abs)}`
}

export function formatWhen(iso: string) {
  const formatted = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso))
  return `${formatted} IST`
}

export function splitSettlement(gross: number, feePct = PLATFORM_FEE_PCT) {
  const fee = Math.round((gross * feePct) / 100)
  const gst = Math.round((fee * 18) / 100)
  return { gross, fee, gst, net: gross - fee - gst }
}

export function roomLabels(property: PropertyType): Record<keyof Rooms, string> {
  if (property === "OFFICE_COMMERCIAL") {
    return { bedrooms: "Cabins", bathrooms: "Washrooms", kitchens: "Pantries", living: "Meeting rooms" }
  }
  if (property === "RETAIL_SHOP") {
    return { bedrooms: "Store rooms", bathrooms: "Washrooms", kitchens: "Pantries", living: "Sales floor" }
  }
  return { bedrooms: "Bedrooms", bathrooms: "Bathrooms", kitchens: "Kitchens", living: "Living rooms" }
}

function brandRank(key: BrandKey, brand: string) {
  for (const tier of FINISH_TIERS) {
    if (TIER_BRANDS[tier][key] === brand) return TIER_RANK[tier]
  }
  return null
}

function brandFactor(input: RequirementInput) {
  let factor = 1
  for (const key of BRAND_KEYS) {
    const chosen = input.brandOverrides[key]
    if (!chosen) continue
    const rank = brandRank(key, chosen)
    if (rank == null) continue
    const delta = rank - TIER_RANK[input.finishTier]
    if (delta > 0) factor += 0.015 * delta
    if (delta < 0) factor += 0.01 * delta
  }
  return Math.min(1.08, Math.max(0.94, factor))
}

function unitRate(input: RequirementInput) {
  const city = cityForPincode(input.pincode) ?? OTHER_CITY
  let raw =
    city.interiorStandard *
    TYPE_FACTOR[input.projectType] *
    TIER_FACTOR[input.finishTier] *
    PROPERTY_FACTOR[input.propertyType] *
    brandFactor(input)
  if (input.projectType === "CIVIL_CONSTRUCTION" && input.numFloors >= 3) raw *= 1.04
  return Math.max(1, Math.round(raw))
}

export function previewRate(input: RequirementInput, tier: FinishTier) {
  if (!/^[1-8]\d{5}$/.test(input.pincode)) return null
  if (!Number.isInteger(input.totalAreaSqft) || input.totalAreaSqft <= 50) return null
  return unitRate({ ...input, finishTier: tier })
}

type LineTemplate = {
  category: string
  brandKey: BrandKey
  share: number
  unit: string
  qty: (input: RequirementInput) => number
}

function templatesFor(input: RequirementInput): LineTemplate[] {
  const area = input.totalAreaSqft
  if (input.projectType === "CIVIL_CONSTRUCTION") {
    return [
      { category: "RCC and structure", brandKey: "cement", share: 0.32, unit: "sq. ft.", qty: () => area },
      { category: "Masonry and plaster", brandKey: "cement", share: 0.16, unit: "sq. ft.", qty: () => area },
      { category: "Flooring", brandKey: "tiles", share: 0.14, unit: "sq. ft.", qty: () => Math.round(area * 1.1) },
      { category: "Doors and windows", brandKey: "cement", share: 0.12, unit: "lots", qty: () => Math.max(4, Math.round(area / 80)) },
      { category: "Electrical", brandKey: "wires", share: 0.1, unit: "points", qty: () => Math.max(8, Math.round(area / 20)) },
      { category: "Plumbing", brandKey: "cement", share: 0.08, unit: "baths", qty: () => Math.max(1, input.rooms.bathrooms) },
      { category: "Painting", brandKey: "paint", share: 0.08, unit: "sq. ft.", qty: () => Math.round(area * 2.8) },
    ]
  }
  if (input.projectType === "RENOVATION") {
    return [
      { category: "Demolition and repair", brandKey: "cement", share: 0.16, unit: "sq. ft.", qty: () => area },
      { category: "Flooring", brandKey: "tiles", share: 0.24, unit: "sq. ft.", qty: () => Math.round(area * 1.1) },
      { category: "Painting", brandKey: "paint", share: 0.16, unit: "sq. ft.", qty: () => Math.round(area * 3) },
      { category: "Carpentry", brandKey: "kitchen", share: 0.18, unit: "sq. ft.", qty: () => Math.max(40, input.rooms.bedrooms * 40) },
      { category: "Electrical", brandKey: "wires", share: 0.14, unit: "points", qty: () => Math.max(8, Math.round(area / 22)) },
      { category: "Plumbing", brandKey: "cement", share: 0.12, unit: "baths", qty: () => Math.max(1, input.rooms.bathrooms) },
    ]
  }
  if (input.projectType === "MEP_HVAC") {
    return [
      { category: "HVAC", brandKey: "wires", share: 0.42, unit: "sq. ft.", qty: () => area },
      { category: "Electrical", brandKey: "wires", share: 0.28, unit: "points", qty: () => Math.max(8, Math.round(area / 16)) },
      { category: "Plumbing", brandKey: "cement", share: 0.2, unit: "baths", qty: () => Math.max(1, input.rooms.bathrooms) },
      { category: "Fire and extras", brandKey: "wires", share: 0.1, unit: "lot", qty: () => 1 },
    ]
  }
  const kitchenShare = input.rooms.kitchens > 0 ? 0.18 : 0
  return [
    { category: "Flooring", brandKey: "tiles", share: 0.22, unit: "sq. ft.", qty: () => Math.round(area * 1.1) },
    { category: "Modular kitchen", brandKey: "kitchen", share: kitchenShare, unit: "lot", qty: () => 1 },
    {
      category: "Wardrobes and carpentry",
      brandKey: "kitchen",
      share: kitchenShare > 0 ? 0.18 : 0.36,
      unit: "sq. ft.",
      qty: () => Math.max(40, input.rooms.bedrooms * 55),
    },
    { category: "False ceiling", brandKey: "paint", share: 0.1, unit: "sq. ft.", qty: () => Math.round(area * 0.6) },
    { category: "Painting", brandKey: "paint", share: 0.12, unit: "sq. ft.", qty: () => Math.round(area * 3.2) },
    { category: "Electrical and lighting", brandKey: "wires", share: 0.12, unit: "points", qty: () => Math.max(12, Math.round(area / 18)) },
    { category: "Plumbing and bathrooms", brandKey: "cement", share: 0.08, unit: "baths", qty: () => Math.max(1, input.rooms.bathrooms) },
  ].filter((line) => line.share > 0) as LineTemplate[]
}

function brandFor(input: RequirementInput, key: BrandKey) {
  return input.brandOverrides[key] || TIER_BRANDS[input.finishTier][key]
}

function buildBoq(input: RequirementInput, point: number): BoqLine[] {
  const templates = templatesFor(input)
  let used = 0
  return templates.map((template, index) => {
    const last = index === templates.length - 1
    const estSubtotal = last ? point - used : Math.floor(point * template.share)
    used += estSubtotal
    return {
      category: template.category,
      brand: brandFor(input, template.brandKey),
      estQty: Math.max(1, template.qty(input)),
      unit: template.unit,
      estSubtotal,
    }
  })
}

function durationFor(input: RequirementInput) {
  const area = input.totalAreaSqft
  let center = 28 + area / 35
  if (input.projectType === "RENOVATION") center = 21 + area / 50
  if (input.projectType === "CIVIL_CONSTRUCTION") {
    center = 75 + area / 22 + Math.max(0, input.numFloors - 1) * 20
  }
  if (input.projectType === "MEP_HVAC") center = 16 + area / 90
  const rounded = Math.round(center)
  return {
    min: Math.max(7, Math.round(rounded * 0.88)),
    max: Math.max(7, Math.round(rounded * 1.12)),
  }
}

export function estimateProject(input: RequirementInput): Estimate {
  const errors = validateRequirement(input)
  const message = Object.values(errors)
  if (message.length > 0) throw new Error(message.join(" "))
  const city = cityForPincode(input.pincode) ?? OTHER_CITY
  const ratePerSqft = unitRate(input)
  const point = ratePerSqft * input.totalAreaSqft
  const materialPct = MATERIAL_PCT[input.projectType]
  const materialAmount = Math.round(point * materialPct)
  const duration = durationFor(input)
  return {
    cityId: city.id,
    cityName: city.name,
    ratePerSqft,
    point,
    min: Math.round(point * 0.94),
    max: Math.round(point * 1.06),
    materialAmount,
    laborAmount: point - materialAmount,
    materialPct,
    durationMinDays: duration.min,
    durationMaxDays: duration.max,
    boq: buildBoq(input, point),
    disclaimer:
      "Indicative range from the city rate card, within about 6%. The binding price is the contractor’s itemised quote after a site visit.",
  }
}

const QUOTE_STYLES = [
  {
    id: "lean",
    title: "Lean bid",
    stance: "Lowest complete price",
    summary: "Same scope, tighter rates, and a longer site calendar.",
    factor: 0.96,
    warranty: 12,
    dayFactor: 1.08,
    exclusions:
      "Designer site visits, municipal fees, and appliances are outside this price.",
  },
  {
    id: "benchmark",
    title: "Benchmark bid",
    stance: "Closest to the city rate",
    summary: "Priced on the same rate card as your estimate.",
    factor: 1.02,
    warranty: 18,
    dayFactor: 1,
    exclusions: "Municipal fees, loose furniture, and appliances are outside this price.",
  },
  {
    id: "specified",
    title: "Specified bid",
    stance: "More allowance",
    summary: "Extra room for specified brands and a longer workmanship warranty.",
    factor: 1.14,
    warranty: 24,
    dayFactor: 0.94,
    exclusions: "Municipal sanction fees and owner-supplied appliances are outside this price.",
  },
] as const

export function milestoneTitles(type: ProjectType) {
  if (type === "CIVIL_CONSTRUCTION") {
    return ["Mobilisation", "Structure", "Finishes", "Handover and retention"]
  }
  if (type === "MEP_HVAC") {
    return ["Mobilisation", "Rough-in", "Fixtures and commissioning", "Handover and retention"]
  }
  if (type === "RENOVATION") {
    return ["Mobilisation and protection", "Demolition and repair", "Finishes", "Handover and retention"]
  }
  return ["Mobilisation and material order", "Carpentry and modular", "Finishes and installation", "Handover and retention"]
}

function scaleLines(lines: BoqLine[], subtotal: number): BoqLine[] {
  const source = lines.reduce((sum, line) => sum + line.estSubtotal, 0)
  if (source <= 0) return lines
  let used = 0
  return lines.map((line, index) => {
    const last = index === lines.length - 1
    const estSubtotal = last ? subtotal - used : Math.floor((line.estSubtotal / source) * subtotal)
    used += estSubtotal
    return { ...line, estSubtotal }
  })
}

function milestonesFor(type: ProjectType, total: number): MilestonePlan[] {
  const titles = milestoneTitles(type)
  const pcts = [20, 30, 40, 10]
  let used = 0
  return titles.map((title, index) => {
    const last = index === titles.length - 1
    const gross = last ? total - used : Math.round((total * pcts[index]) / 100)
    used += gross
    return { stageNo: index + 1, title, pct: pcts[index], gross }
  })
}

export function buildQuotes(input: RequirementInput, estimate: Estimate): Quote[] {
  const quotes = QUOTE_STYLES.map((style) => {
    const total = Math.round(estimate.point * style.factor)
    const subtotal = Math.round(total / 1.18)
    const gst = total - subtotal
    const completionDays = Math.max(7, Math.round(estimate.durationMaxDays * style.dayFactor))
    return {
      id: style.id,
      title: style.title,
      stance: style.stance,
      summary: style.summary,
      subtotal,
      gst,
      total,
      completionDays,
      warrantyMonths: style.warranty,
      exclusions: style.exclusions,
      isL1: false,
      lineItems: scaleLines(estimate.boq, subtotal),
      milestones: milestonesFor(input.projectType, total),
    }
  })
  const lowest = Math.min(...quotes.map((quote) => quote.total))
  let marked = false
  return quotes.map((quote) => {
    const isL1 = !marked && quote.total === lowest
    if (isL1) marked = true
    return { ...quote, isL1 }
  })
}

export function createProject(input: RequirementInput, id = crypto.randomUUID()): Project {
  return {
    id,
    createdAt: new Date().toISOString(),
    input,
    status: "DRAFT",
    quotes: [],
    selectedQuoteId: null,
    siteVisitQuoteIds: [],
    signedName: null,
    signedAt: null,
    fundedStageNos: [],
  }
}

export function publishProject(project: Project): Project {
  const estimate = estimateProject(project.input)
  return {
    ...project,
    status: "QUOTES_RECEIVED",
    quotes: buildQuotes(project.input, estimate),
    selectedQuoteId: null,
    signedName: null,
    signedAt: null,
    fundedStageNos: [],
  }
}

export function selectQuote(project: Project, quoteId: string): Project {
  if (project.fundedStageNos.length > 0) return project
  if (!project.quotes.some((quote) => quote.id === quoteId)) return project
  return {
    ...project,
    selectedQuoteId: quoteId,
    status: "CONTRACTOR_SELECTED",
    signedName: null,
    signedAt: null,
    fundedStageNos: [],
  }
}

export function clearSelection(project: Project): Project {
  if (project.status !== "CONTRACTOR_SELECTED") return project
  return { ...project, selectedQuoteId: null, status: "QUOTES_RECEIVED" }
}

export function requestSiteVisit(project: Project, quoteId: string): Project {
  if (project.siteVisitQuoteIds.includes(quoteId)) return project
  return { ...project, siteVisitQuoteIds: [...project.siteVisitQuoteIds, quoteId] }
}

export function signWorkOrder(project: Project, name: string, at: string): Project {
  return {
    ...project,
    signedName: name.trim(),
    signedAt: at,
    status: "WORK_ORDER_SIGNED",
  }
}

export function fundMobilisation(project: Project): Project {
  if (project.fundedStageNos.includes(1)) return project
  return { ...project, status: "IN_PROGRESS", fundedStageNos: [1] }
}

export function selectedQuote(project: Project) {
  return project.quotes.find((quote) => quote.id === project.selectedQuoteId) ?? null
}

export const EMPTY_REQUIREMENT: RequirementInput = {
  projectType: "INTERIOR_DESIGN",
  propertyType: "APARTMENT_FLAT",
  pincode: "",
  totalAreaSqft: 0,
  numFloors: 1,
  rooms: { bedrooms: 2, bathrooms: 2, kitchens: 1, living: 1 },
  expectedStart: "WITHIN_1_MONTH",
  finishTier: "STANDARD",
  brandOverrides: {},
  hasDrawings: false,
  layoutFileNames: [],
  requestDrawings: false,
  notes: "",
}
