"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { Authed, Screen } from "@/components/shell"
import {
  FINISH_TIERS,
  PROJECT_TYPE_COPY,
  PROPERTY_COPY,
  STATUS_COPY,
  TIER_COPY,
  clearSelection,
  estimateProject,
  formatWhen,
  fundMobilisation,
  publishProject,
  requestSiteVisit,
  rupees,
  rupeesInLakhs,
  selectQuote,
  selectedQuote,
  signWorkOrder,
  splitSettlement,
  type FinishTier,
  type Quote,
} from "@/lib/pricing"
import { useStore } from "@/lib/store"
import { cn } from "cn"

export function ProjectScreen() {
  return (
    <Authed>
      <ProjectBody />
    </Authed>
  )
}

function ProjectBody() {
  const params = useParams<{ id: string }>()
  const { session, projects, updateProject } = useStore()
  const project = projects.find((item) => item.id === params.id)
  const [openQuote, setOpenQuote] = useState<string | null>(null)
  const [signName, setSignName] = useState("")
  const [signError, setSignError] = useState("")
  const [confirmFund, setConfirmFund] = useState(false)

  const estimate = useMemo(() => {
    if (!project) return null
    try {
      return estimateProject(project.input)
    } catch {
      return null
    }
  }, [project])

  if (!project || !estimate || !session) {
    return (
      <Screen>
        <main className="px-5 pt-10">
          <h1 className="font-display text-4xl">This project is not on this phone.</h1>
          <Link href="/home" className="mt-6 inline-block text-sm font-semibold text-primary">
            Back home
          </Link>
        </main>
      </Screen>
    )
  }

  const active = project
  const quote = selectedQuote(active)
  const locked = active.status !== "DRAFT"
  const materialPct = Math.round(estimate.materialPct * 100)
  const stageOne = quote?.milestones[0]
  const split = stageOne ? splitSettlement(stageOne.gross) : null
  const sticky = active.status === "DRAFT" || active.status === "WORK_ORDER_SIGNED"

  function setTier(tier: FinishTier) {
    if (locked) return
    updateProject(active.id, (current) => ({
      ...current,
      input: { ...current.input, finishTier: tier, brandOverrides: {} },
    }))
  }

  return (
    <Screen tabs={!sticky}>
      <main className={cn("px-5 pt-5", sticky && "pb-36")}>
        <div className="flex items-center justify-between">
          <Link href="/home" className="text-sm font-medium">
            Home
          </Link>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium">{STATUS_COPY[active.status]}</span>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          {PROJECT_TYPE_COPY[active.input.projectType].title} · {PROPERTY_COPY[active.input.propertyType]}
        </p>
        <h1 className="font-display mt-2 text-[2.5rem] leading-[1.05]">
          {rupeesInLakhs(estimate.min)} – {rupeesInLakhs(estimate.max)}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {rupees(estimate.ratePerSqft)} / sq. ft. · {TIER_COPY[active.input.finishTier].title} · {estimate.cityName}
        </p>

        {active.input.requestDrawings ? (
          <p className="mt-4 rounded-2xl bg-[#f3e4d4] px-4 py-3 text-sm leading-relaxed">
            A drawing request is saved with this project. The prices below still come from the rate card, until an architect issues a BOQ.
          </p>
        ) : null}

        {!locked ? (
          <div className="mt-5 grid grid-cols-3 gap-2">
            {FINISH_TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTier(tier)}
                aria-pressed={active.input.finishTier === tier}
                className={cn(
                  "min-h-11 rounded-xl border text-sm font-medium",
                  active.input.finishTier === tier ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card",
                )}
              >
                {TIER_COPY[tier].title}
              </button>
            ))}
          </div>
        ) : null}

        <section className="mt-6 rounded-[1.4rem] border border-border bg-card px-4 py-4">
          <div className="flex h-3 overflow-hidden rounded-full bg-[#d7efe3]">
            <div className="h-full bg-[#9c4221]" style={{ width: `${materialPct}%` }} />
          </div>
          <div className="mt-3 flex justify-between text-sm">
            <span>Materials {materialPct}% · {rupeesInLakhs(estimate.materialAmount)}</span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Labor and execution {100 - materialPct}% · {rupeesInLakhs(estimate.laborAmount)}
          </p>
          <p className="mt-3 text-sm">
            About {estimate.durationMinDays}–{estimate.durationMaxDays} days on site.
          </p>
        </section>

        <details className="mt-3 rounded-[1.4rem] border border-border bg-card px-4 py-4">
          <summary className="cursor-pointer text-sm font-semibold">Tentative bill of quantities</summary>
          <ul className="mt-4 grid gap-3">
            {estimate.boq.map((line) => (
              <li key={line.category} className="flex items-start justify-between gap-3 text-sm">
                <span>
                  <span className="block font-medium">{line.category}</span>
                  <span className="text-muted-foreground">
                    {line.brand} · {line.estQty.toLocaleString("en-IN")} {line.unit}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums">{rupees(line.estSubtotal)}</span>
              </li>
            ))}
          </ul>
        </details>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{estimate.disclaimer}</p>

        {active.quotes.length > 0 ? (
          <section className="mt-8">
            <h2 className="font-display text-3xl">Compare the scope</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              These three prices cover the same bill of quantities. They are rate-card scenarios, so you can judge the comparison before live contractors join.
            </p>
            <div className="mt-4 grid gap-3">
              {active.quotes.map((item) => (
                <QuoteCard
                  key={item.id}
                  quote={item}
                  open={openQuote === item.id}
                  selected={active.selectedQuoteId === item.id}
                  visitRequested={active.siteVisitQuoteIds.includes(item.id)}
                  canChoose={active.status === "QUOTES_RECEIVED" || active.status === "CONTRACTOR_SELECTED"}
                  onToggle={() => setOpenQuote((current) => (current === item.id ? null : item.id))}
                  onChoose={() => {
                    updateProject(active.id, (current) => selectQuote(current, item.id))
                    setSignName("")
                    setSignError("")
                    window.setTimeout(() => {
                      document.getElementById("work-order")?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }, 50)
                  }}
                  onVisit={() => updateProject(active.id, (current) => requestSiteVisit(current, item.id))}
                />
              ))}
            </div>
          </section>
        ) : null}

        {quote && active.status !== "QUOTES_RECEIVED" ? (
          <section id="work-order" className="mt-8 rounded-[1.4rem] border border-border bg-card px-4 py-4">
            <h2 className="font-display text-3xl">Work order</h2>
            <p className="mt-2 text-sm text-muted-foreground">{quote.title} · {rupees(quote.total)} including GST</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {quote.milestones.map((stage) => {
                const funded = active.fundedStageNos.includes(stage.stageNo)
                return (
                  <li key={stage.stageNo} className="flex items-center justify-between gap-3">
                    <span>
                      <span className="block font-medium">{stage.title}</span>
                      <span className="text-muted-foreground">{stage.pct}% · {funded ? "Funded" : "Waiting"}</span>
                    </span>
                    <span className="tabular-nums">{rupees(stage.gross)}</span>
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{quote.exclusions}</p>
            {active.signedName && active.signedAt ? (
              <p className="mt-4 text-sm">
                Signed by {active.signedName} · {formatWhen(active.signedAt)}
              </p>
            ) : null}
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              The last 10% is retention until snags are closed. A signed PDF is added when document storage is connected.
            </p>
            {active.status === "CONTRACTOR_SELECTED" ? (
              <div className="mt-4 grid gap-2">
                <label className="grid gap-1.5 text-sm font-medium">
                  Type your name to sign
                  <input
                    value={signName}
                    onChange={(event) => setSignName(event.target.value)}
                    className="h-12 rounded-2xl border border-border bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
                    placeholder={session.fullName}
                    autoComplete="name"
                  />
                </label>
                {signError ? (
                  <p role="alert" className="text-sm text-destructive">
                    {signError}
                  </p>
                ) : null}
                <Button
                  type="button"
                  className="h-12 rounded-2xl text-base"
                  onClick={() => {
                    if (signName.trim().toLowerCase() !== session.fullName.trim().toLowerCase()) {
                      setSignError(`Type your name as it is on the account: ${session.fullName}.`)
                      return
                    }
                    setSignError("")
                    updateProject(active.id, (current) => signWorkOrder(current, session.fullName, new Date().toISOString()))
                  }}
                >
                  Sign work order
                </Button>
                <button
                  type="button"
                  className="h-11 text-sm font-medium text-primary"
                  onClick={() => updateProject(active.id, (current) => clearSelection(current))}
                >
                  Choose a different bid
                </button>
              </div>
            ) : null}
            {active.status === "IN_PROGRESS" && stageOne ? (
              <p className="mt-4 text-sm leading-relaxed">
                Stage 1 is held. The contractor app will ask for geo-tagged photos. You then have 48–72 hours to approve or dispute. That approval step is the next build.
              </p>
            ) : null}
          </section>
        ) : null}
      </main>

      {active.status === "DRAFT" ? (
        <Bar>
          <Button
            type="button"
            className="h-12 w-full rounded-2xl text-base"
            onClick={() => updateProject(active.id, (current) => publishProject(current))}
          >
            Compare full-scope bids
          </Button>
        </Bar>
      ) : null}

      {active.status === "WORK_ORDER_SIGNED" && stageOne && split ? (
        <Bar>
          {confirmFund ? (
            <div className="grid gap-3">
              <p className="text-sm leading-relaxed">
                Hold {rupees(split.gross)} for {stageOne.title}. This stays on this phone. A licensed payment partner will collect it before launch, and you are not charged now.
              </p>
              <Button
                type="button"
                className="h-12 w-full rounded-2xl text-base"
                onClick={() => updateProject(active.id, (current) => fundMobilisation(current))}
              >
                Hold {rupees(split.gross)}
              </Button>
              <button type="button" className="h-10 text-sm font-medium" onClick={() => setConfirmFund(false)}>
                Back
              </button>
            </div>
          ) : (
            <Button type="button" className="h-12 w-full rounded-2xl text-base" onClick={() => setConfirmFund(true)}>
              Fund mobilisation · {rupees(stageOne.gross)}
            </Button>
          )}
        </Bar>
      ) : null}
    </Screen>
  )
}

function QuoteCard({
  quote,
  open,
  selected,
  visitRequested,
  canChoose,
  onToggle,
  onChoose,
  onVisit,
}: {
  quote: Quote
  open: boolean
  selected: boolean
  visitRequested: boolean
  canChoose: boolean
  onToggle: () => void
  onChoose: () => void
  onVisit: () => void
}) {
  return (
    <article className={cn("rounded-[1.4rem] border bg-card px-4 py-4", quote.isL1 ? "border-[#1f6b4a]" : "border-border")}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold">{quote.title}</h3>
            {quote.isL1 ? (
              <span className="rounded-full bg-[#e5f4ec] px-2 py-0.5 text-[11px] font-semibold text-[#1f6b4a]">Lowest eligible</span>
            ) : null}
            {selected ? <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">Selected</span> : null}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{quote.stance}</p>
        </div>
        <p className="text-right font-display text-2xl leading-none">{rupeesInLakhs(quote.total)}</p>
      </div>
      <p className="mt-3 text-sm leading-relaxed">{quote.summary}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {quote.completionDays} days · {quote.warrantyMonths}-month warranty · GST included
      </p>
      <div className="mt-3 flex gap-4 text-sm font-semibold">
        <button type="button" onClick={onToggle} className="text-primary">
          {open ? "Hide lines" : "Show lines"}
        </button>
        {canChoose && !selected ? (
          <button type="button" onClick={onChoose} className="text-primary">
            Choose this bid
          </button>
        ) : null}
      </div>
      {open ? (
        <div className="mt-4 border-t border-border pt-3">
          <ul className="grid gap-2 text-sm">
            {quote.lineItems.map((line) => (
              <li key={line.category} className="flex justify-between gap-3">
                <span>
                  {line.category}
                  <span className="block text-muted-foreground">{line.brand}</span>
                </span>
                <span className="tabular-nums">{rupees(line.estSubtotal)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-muted-foreground">{quote.exclusions}</p>
          <button type="button" onClick={onVisit} className="mt-3 text-sm font-semibold text-primary">
            {visitRequested ? "Site visit requested" : "Request a site visit"}
          </button>
        </div>
      ) : null}
    </article>
  )
}

function Bar({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 mx-auto w-full max-w-[430px] border-t border-border bg-[#f7f1e8]/95 p-4 backdrop-blur">
      {children}
    </div>
  )
}
