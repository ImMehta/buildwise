"use client"

import Link from "next/link"

import { Authed, Screen } from "@/components/shell"
import {
  PROJECT_TYPE_COPY,
  rupees,
  selectedQuote,
  splitSettlement,
} from "@/lib/pricing"
import { useStore } from "@/lib/store"

export function WalletScreen() {
  return (
    <Authed>
      <WalletBody />
    </Authed>
  )
}

function WalletBody() {
  const { projects } = useStore()
  const rows = projects.flatMap((project) => {
    const quote = selectedQuote(project)
    if (!quote) return []
    return project.fundedStageNos.map((stageNo) => {
      const stage = quote.milestones.find((item) => item.stageNo === stageNo)
      if (!stage) return null
      return { project, stage, split: splitSettlement(stage.gross) }
    })
  }).filter((row) => row !== null)

  const held = rows.reduce((sum, row) => sum + row.split.gross, 0)

  return (
    <Screen>
      <main className="px-5 pt-8">
        <p className="text-sm text-muted-foreground">Wallet</p>
        <h1 className="font-display text-4xl leading-none">Held for work</h1>
        <p className="mt-4 font-display text-5xl leading-none tabular-nums">{rupees(held)}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Released so far: {rupees(0)}. A stage leaves the wallet only after you approve the contractor’s proof.
        </p>

        {rows.length === 0 ? (
          <section className="mt-8 rounded-[1.4rem] border border-dashed border-border px-4 py-5">
            <p className="text-sm leading-relaxed">
              Nothing is held yet. When you fund mobilisation, the full amount stays here until that stage is approved.
            </p>
            <Link href="/home" className="mt-4 inline-block text-sm font-semibold text-primary">
              Back to projects
            </Link>
          </section>
        ) : (
          <ul className="mt-8 grid gap-3">
            {rows.map((row) => (
              <li key={`${row.project.id}-${row.stage.stageNo}`} className="rounded-[1.4rem] border border-border bg-card px-4 py-4">
                <Link href={`/project/${row.project.id}`} className="text-sm font-semibold">
                  {PROJECT_TYPE_COPY[row.project.input.projectType].title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  Stage {row.stage.stageNo} · {row.stage.title}
                </p>
                <dl className="mt-4 grid gap-2 text-sm">
                  <Row label="You funded" value={rupees(row.split.gross)} />
                  <Row label="Contractor receives on approval" value={rupees(row.split.net)} />
                  <Row label="Platform fee, from the contractor" value={rupees(row.split.fee)} />
                  <Row label="GST on that fee" value={rupees(row.split.gst)} />
                </dl>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-8 pb-4 text-xs leading-relaxed text-muted-foreground">
          On a ₹1,00,000 stage at the 1% fee, Buildwise keeps ₹1,000 plus ₹180 GST, and the contractor receives ₹98,820. You fund the gross amount. The fee is not added on top.
        </p>
      </main>
    </Screen>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  )
}
