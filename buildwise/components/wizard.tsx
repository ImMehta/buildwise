"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useState, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import { Authed } from "@/components/shell"
import { wizardStorageKey } from "@/lib/draft"
import {
  BRAND_KEYS,
  BRAND_LABEL,
  EMPTY_REQUIREMENT,
  FINISH_TIERS,
  PROJECT_TYPES,
  PROJECT_TYPE_COPY,
  PROPERTY_TYPES,
  PROPERTY_COPY,
  START_COPY,
  START_WINDOWS,
  TIER_BRANDS,
  TIER_COPY,
  cityForPincode,
  createProject,
  previewRate,
  roomLabels,
  rupees,
  validateRequirement,
  type BrandKey,
  type FieldErrors,
  type FinishTier,
  type RequirementInput,
  type Rooms,
} from "@/lib/pricing"
import { useStore } from "@/lib/store"
import { cn } from "cn"

const draftCache = new Map<string, string | null>()

function cachedDraft(key: string | null, blank: boolean) {
  if (!key || blank) return null
  if (!draftCache.has(key)) draftCache.set(key, sessionStorage.getItem(key))
  return draftCache.get(key) ?? null
}

function forgetDraft(key: string) {
  sessionStorage.removeItem(key)
  draftCache.delete(key)
}

function parseDraft(raw: string | null) {
  if (!raw) return { step: 1 as const, input: EMPTY_REQUIREMENT }
  try {
    const saved = JSON.parse(raw) as { step?: 1 | 2; input?: RequirementInput }
    if (saved.input?.projectType) {
      return { step: saved.step === 2 ? (2 as const) : (1 as const), input: saved.input }
    }
  } catch {
    return { step: 1 as const, input: EMPTY_REQUIREMENT }
  }
  return { step: 1 as const, input: EMPTY_REQUIREMENT }
}

export function Wizard() {
  return (
    <Authed>
      <WizardForm />
    </Authed>
  )
}

function WizardForm() {
  const blank = useSearchParams().get("blank") === "1"
  const { session } = useStore()
  const storageKey = session ? wizardStorageKey(session.mobile) : null
  const raw = useSyncExternalStore(
    () => () => {},
    () => cachedDraft(storageKey, blank),
    () => null,
  )
  return (
    <WizardFields
      key={`${storageKey ?? "none"}:${blank ? "blank" : "keep"}:${raw ?? ""}`}
      storageKey={storageKey}
      blank={blank}
      initialRaw={raw}
    />
  )
}

function WizardFields({
  storageKey,
  blank,
  initialRaw,
}: {
  storageKey: string | null
  blank: boolean
  initialRaw: string | null
}) {
  const router = useRouter()
  const { session, saveProject } = useStore()
  const starting = parseDraft(blank ? null : initialRaw)
  const [step, setStep] = useState<1 | 2>(starting.step)
  const [input, setInput] = useState<RequirementInput>(starting.input)
  const [areaText, setAreaText] = useState(starting.input.totalAreaSqft > 0 ? String(starting.input.totalAreaSqft) : "")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState("")
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (!storageKey) return
    const meaningful = step === 2 || input.pincode.length > 0 || Number(areaText) > 0
    if (!meaningful) {
      if (blank) forgetDraft(storageKey)
      return
    }
    sessionStorage.setItem(storageKey, JSON.stringify({ step, input }))
  }, [areaText, blank, input, step, storageKey])

  const city = cityForPincode(input.pincode)
  const labels = roomLabels(input.propertyType)

  function patch(partial: Partial<RequirementInput>) {
    setInput((current) => ({ ...current, ...partial }))
  }

  function setRoom(key: keyof Rooms, value: number) {
    setInput((current) => ({ ...current, rooms: { ...current.rooms, [key]: value } }))
  }

  function continueStep() {
    const next = { ...input, totalAreaSqft: Number(areaText) }
    const found = validateRequirement({ ...next, finishTier: "STANDARD", notes: "" })
    const stepErrors: FieldErrors = {}
    for (const key of ["projectType", "propertyType", "pincode", "totalAreaSqft", "numFloors", "rooms", "expectedStart"]) {
      if (found[key]) stepErrors[key] = found[key]
    }
    setInput(next)
    setErrors(stepErrors)
    if (Object.keys(stepErrors).length === 0) setStep(2)
  }

  async function submit() {
    const next = { ...input, totalAreaSqft: Number(areaText) }
    const found = validateRequirement(next)
    setInput(next)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      if (found.pincode || found.totalAreaSqft || found.numFloors) setStep(1)
      return
    }
    setPending(true)
    setFormError("")
    try {
      const response = await fetch("/api/v1/projects/estimate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(next),
      })
      const payload = (await response.json()) as { error?: string; errors?: Record<string, string> }
      if (!response.ok) {
        setFormError(payload.errors ? Object.values(payload.errors).join(" ") : payload.error ?? "The estimate did not go through.")
        setPending(false)
        return
      }
      const project = createProject(next)
      saveProject(project)
      if (session) forgetDraft(wizardStorageKey(session.mobile))
      router.push(`/project/${project.id}`)
    } catch {
      setFormError("The estimate service did not respond. Check your connection and try again.")
      setPending(false)
    }
  }

  return (
    <form
      className="flex min-h-dvh flex-col"
      onSubmit={(event) => {
        event.preventDefault()
        if (step === 1) continueStep()
        else void submit()
      }}
    >
      <header className="flex items-center justify-between px-4 pt-4">
        <button
          type="button"
          onClick={() => (step === 2 ? setStep(1) : router.push("/home"))}
          className="h-11 px-1 text-sm font-medium"
        >
          Back
        </button>
        <p className="text-sm text-muted-foreground">Step {step} of 2</p>
      </header>
      <div className="px-5 pt-2">
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: step === 1 ? "50%" : "100%" }} />
        </div>
      </div>

      <div className="flex-1 px-5 pt-6 pb-40">
        {step === 1 ? (
          <div className="grid gap-6">
            <div>
              <h1 className="font-display text-4xl leading-none">The site</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Tell us the work, the place, and the area. The rate card does the rest.
              </p>
            </div>
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-medium">Type of work</legend>
              <div className="grid grid-cols-2 gap-2">
                {PROJECT_TYPES.map((type) => (
                  <Choice
                    key={type}
                    selected={input.projectType === type}
                    onClick={() => patch({ projectType: type })}
                  >
                    <span className="block text-sm font-semibold">{PROJECT_TYPE_COPY[type].title}</span>
                    <span className={cn("mt-0.5 block text-xs", input.projectType === type ? "text-primary-foreground/80" : "text-muted-foreground")}>
                      {PROJECT_TYPE_COPY[type].detail}
                    </span>
                  </Choice>
                ))}
              </div>
            </fieldset>
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-medium">Property</legend>
              <div className="grid grid-cols-2 gap-2">
                {PROPERTY_TYPES.map((type) => (
                  <Choice key={type} selected={input.propertyType === type} onClick={() => patch({ propertyType: type })}>
                    <span className="text-sm font-medium">{PROPERTY_COPY[type]}</span>
                  </Choice>
                ))}
              </div>
            </fieldset>
            <label className="grid gap-1.5 text-sm font-medium">
              Pincode
              <input
                value={input.pincode}
                onChange={(event) => patch({ pincode: event.target.value.replace(/\D/g, "").slice(0, 6) })}
                inputMode="numeric"
                className="h-12 rounded-2xl border border-border bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
                placeholder="560001"
              />
              <span className="text-xs font-normal text-muted-foreground" aria-live="polite">
                {city
                  ? `${city.name}${city.id === "other" ? " · national average rate" : " rate card"}`
                  : "Used to pick the city rate. The street address stays off the lead."}
              </span>
              {errors.pincode ? <Alert>{errors.pincode}</Alert> : null}
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Total area to price
              <span className="flex h-12 overflow-hidden rounded-2xl border border-border bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40">
                <input
                  value={areaText}
                  onChange={(event) => setAreaText(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none"
                  placeholder="1200"
                />
                <span className="grid place-items-center pr-3 text-sm text-muted-foreground">sq. ft.</span>
              </span>
              <span className="text-xs font-normal text-muted-foreground">
                Enter the full area you want priced, across all floors.
              </span>
              {errors.totalAreaSqft ? <Alert>{errors.totalAreaSqft}</Alert> : null}
            </label>
            {input.projectType === "CIVIL_CONSTRUCTION" ? (
              <Stepper
                label="Floors"
                value={input.numFloors}
                min={1}
                max={10}
                onChange={(numFloors) => patch({ numFloors })}
              />
            ) : null}
            <div className="grid gap-2">
              <p className="text-sm font-medium">Rooms</p>
              {(Object.keys(labels) as (keyof Rooms)[]).map((key) => (
                <Stepper key={key} label={labels[key]} value={input.rooms[key]} min={0} max={20} onChange={(value) => setRoom(key, value)} />
              ))}
            </div>
            <fieldset className="grid gap-2">
              <legend className="mb-1 text-sm font-medium">When should it start?</legend>
              <div className="grid grid-cols-2 gap-2">
                {START_WINDOWS.map((window) => (
                  <Choice
                    key={window}
                    selected={input.expectedStart === window}
                    onClick={() => patch({ expectedStart: window })}
                  >
                    <span className="text-sm font-medium">{START_COPY[window]}</span>
                  </Choice>
                ))}
              </div>
            </fieldset>
          </div>
        ) : (
          <div className="grid gap-6">
            <div>
              <h1 className="font-display text-4xl leading-none">Finish and drawings</h1>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {city ? `${TIER_COPY.STANDARD.title} in ${city.name} is the benchmark.` : "Standard is the city benchmark."}
              </p>
            </div>
            <div className="grid gap-2">
              {FINISH_TIERS.map((tier) => {
                const rate = previewRate({ ...input, totalAreaSqft: Number(areaText) || input.totalAreaSqft }, tier)
                return (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => patch({ finishTier: tier, brandOverrides: {} })}
                    aria-pressed={input.finishTier === tier}
                    className={cn(
                      "rounded-2xl border px-4 py-3 text-left",
                      input.finishTier === tier ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
                    )}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold">{TIER_COPY[tier].title}</span>
                      <span className="text-sm tabular-nums">{rate ? `${rupees(rate)} / sq. ft.` : ""}</span>
                    </span>
                    <span className={cn("mt-1 block text-sm", input.finishTier === tier ? "text-primary-foreground/80" : "text-muted-foreground")}>
                      {TIER_COPY[tier].detail}
                    </span>
                  </button>
                )
              })}
            </div>
            <details className="rounded-2xl border border-border bg-card px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium">Change a default brand</summary>
              <div className="mt-3 grid gap-3">
                {BRAND_KEYS.filter((key) => key !== "kitchen" || input.projectType === "INTERIOR_DESIGN" || input.projectType === "RENOVATION").map((key) => (
                  <BrandSelect
                    key={key}
                    brandKey={key}
                    tier={input.finishTier}
                    value={input.brandOverrides[key] ?? ""}
                    onChange={(value) =>
                      patch({
                        brandOverrides: {
                          ...input.brandOverrides,
                          [key]: value || undefined,
                        },
                      })
                    }
                  />
                ))}
              </div>
            </details>
            <fieldset className="grid gap-3">
              <legend className="text-sm font-medium">Drawings</legend>
              <div className="grid grid-cols-2 gap-2">
                <Choice selected={input.hasDrawings} onClick={() => patch({ hasDrawings: true, requestDrawings: false })}>
                  <span className="text-sm font-medium">I have a layout</span>
                </Choice>
                <Choice selected={!input.hasDrawings} onClick={() => patch({ hasDrawings: false, layoutFileNames: [] })}>
                  <span className="text-sm font-medium">No layout yet</span>
                </Choice>
              </div>
              {input.hasDrawings ? (
                <label className="grid gap-2 text-sm">
                  <span className="text-muted-foreground">PDF, JPG, PNG, or DWG. Up to 5 files, 15 MB each.</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.dwg,application/pdf,image/jpeg,image/png"
                    multiple
                    className="text-sm"
                    onChange={(event) => {
                      const files = Array.from(event.target.files ?? [])
                      if (files.length > 5) {
                        setErrors((current) => ({ ...current, layoutFileNames: "Attach up to 5 files." }))
                        return
                      }
                      const tooBig = files.find((file) => file.size > 15 * 1024 * 1024)
                      if (tooBig) {
                        setErrors((current) => ({ ...current, layoutFileNames: `${tooBig.name} is over 15 MB.` }))
                        return
                      }
                      setErrors((current) => ({ ...current, layoutFileNames: "" }))
                      patch({ layoutFileNames: files.map((file) => file.name) })
                    }}
                  />
                  {input.layoutFileNames.length > 0 ? (
                    <span className="text-xs text-muted-foreground">
                      Names saved with the project: {input.layoutFileNames.join(", ")}. The files themselves upload once storage is connected.
                    </span>
                  ) : null}
                  {errors.layoutFileNames ? <Alert>{errors.layoutFileNames}</Alert> : null}
                </label>
              ) : (
                <label className="flex items-start gap-3 rounded-2xl border border-border bg-card px-3 py-3 text-sm">
                  <input
                    type="checkbox"
                    checked={input.requestDrawings}
                    onChange={(event) => patch({ requestDrawings: event.target.checked })}
                    className="mt-1 size-4"
                  />
                  <span>Request drawings from an architect before treating this as a final scope.</span>
                </label>
              )}
            </fieldset>
            <label className="grid gap-1.5 text-sm font-medium">
              Notes
              <textarea
                value={input.notes}
                maxLength={500}
                onChange={(event) => patch({ notes: event.target.value })}
                rows={4}
                className="scroll-mb-32 rounded-2xl border border-border bg-card px-3 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
                placeholder="Vaastu preferences, a modular kitchen finish, access limits…"
              />
              <span className="text-xs font-normal text-muted-foreground">{input.notes.length}/500</span>
              {errors.notes ? <Alert>{errors.notes}</Alert> : null}
            </label>
            {formError ? <Alert>{formError}</Alert> : null}
          </div>
        )}
      </div>
      <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[430px] border-t border-border bg-[#f7f1e8]/95 p-4 backdrop-blur">
        <Button type="submit" disabled={pending} className="h-12 w-full rounded-2xl text-base">
          {pending ? "Checking the rate card…" : step === 1 ? "Continue" : "See the estimate"}
        </Button>
      </div>
    </form>
  )
}

function Choice({
  selected,
  onClick,
  children,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "min-h-12 rounded-2xl border px-3 py-2 text-left",
        selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
      )}
    >
      {children}
    </button>
  )
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-3 py-1.5">
      <span className="text-sm font-medium">{label}</span>
      <span className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid size-11 place-items-center rounded-xl text-lg"
        >
          –
        </button>
        <span className="w-6 text-center text-sm tabular-nums">{value}</span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid size-11 place-items-center rounded-xl text-lg"
        >
          +
        </button>
      </span>
    </div>
  )
}

function BrandSelect({
  brandKey,
  tier,
  value,
  onChange,
}: {
  brandKey: BrandKey
  tier: FinishTier
  value: string
  onChange: (value: string) => void
}) {
  const options = FINISH_TIERS.map((item) => TIER_BRANDS[item][brandKey])
  return (
    <label className="grid gap-1 text-sm">
      {BRAND_LABEL[brandKey]}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-xl border border-border bg-background px-2"
      >
        <option value="">Tier default · {TIER_BRANDS[tier][brandKey]}</option>
        {options.map((brand) => (
          <option key={brand} value={brand}>
            {brand}
          </option>
        ))}
      </select>
    </label>
  )
}

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-sm font-normal text-destructive">
      {children}
    </p>
  )
}
