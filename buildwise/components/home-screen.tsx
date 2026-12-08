"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"

import { Authed, Screen } from "@/components/shell"
import { wizardStorageKey } from "@/lib/draft"
import {
  PROJECT_TYPE_COPY,
  STATUS_COPY,
  estimateProject,
  rupeesInLakhs,
} from "@/lib/pricing"
import { useStore } from "@/lib/store"

export function HomeScreen() {
  return (
    <Authed>
      <HomeBody />
    </Authed>
  )
}

function HomeBody() {
  const { session, projects } = useStore()
  const phone = session?.mobile ?? ""
  const draftPending = useSyncExternalStore(
    () => () => {},
    () => Boolean(phone && sessionStorage.getItem(wizardStorageKey(phone))),
    () => false,
  )

  const first = session?.fullName.split(" ")[0] ?? ""
  const ordered = [...projects].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))

  return (
    <Screen>
      <main className="px-5 pt-8">
        <p className="text-sm text-muted-foreground">Hello</p>
        <h1 className="font-display text-[2.6rem] leading-none">{first}</h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Price the work, compare full-scope bids, then fund one stage at a time.
        </p>

        {draftPending ? (
          <Link href="/new" className="mt-6 block rounded-2xl border border-primary/30 bg-[#f8efe4] px-4 py-4">
            <p className="text-sm font-semibold">Finish the details you started</p>
            <p className="mt-1 text-sm text-muted-foreground">Your answers are still on this phone.</p>
          </Link>
        ) : null}

        {ordered.length === 0 ? (
          <section className="mt-6 rounded-[1.6rem] bg-primary px-5 py-6 text-primary-foreground">
            <h2 className="font-display text-3xl leading-tight">Start with a room, a floor, or a full house.</h2>
            <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">
              A typical apartment interior takes about a minute to price.
            </p>
            <Link
              href={draftPending ? "/new?blank=1" : "/new"}
              className="mt-5 inline-flex h-12 items-center rounded-2xl bg-[#fff8f3] px-4 text-sm font-semibold text-primary"
            >
              Estimate a project
            </Link>
          </section>
        ) : (
          <div className="mt-6 grid gap-3">
            {ordered.map((project) => {
              let range = ""
              try {
                const estimate = estimateProject(project.input)
                range = `${rupeesInLakhs(estimate.min)} – ${rupeesInLakhs(estimate.max)}`
              } catch {
                range = "Estimate needs a review"
              }
              return (
                <Link key={project.id} href={`/project/${project.id}`} className="rounded-[1.4rem] border border-border bg-card px-4 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">{PROJECT_TYPE_COPY[project.input.projectType].title}</p>
                    <span className="rounded-full bg-muted px-2 py-1 text-[11px] font-medium">{STATUS_COPY[project.status]}</span>
                  </div>
                  <p className="mt-3 font-display text-2xl leading-none">{range}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {project.input.totalAreaSqft.toLocaleString("en-IN")} sq. ft. · {project.input.pincode}
                  </p>
                </Link>
              )
            })}
            <Link href="/new?blank=1" className="mt-1 text-center text-sm font-semibold text-primary">
              Estimate another project
            </Link>
          </div>
        )}

        <section className="mt-8 grid gap-4 pb-4">
          <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">How the money moves</h2>
          {[
            ["1", "You see a range from the city rate card."],
            ["2", "Three full-scope prices sit side by side. The lowest is marked."],
            ["3", "You fund a stage. It stays held until you approve the work."],
          ].map(([index, line]) => (
            <div key={index} className="flex gap-3">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold">{index}</span>
              <p className="pt-1 text-sm leading-relaxed">{line}</p>
            </div>
          ))}
        </section>
      </main>
    </Screen>
  )
}
