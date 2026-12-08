"use client"

import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { Authed, Screen } from "@/components/shell"
import { useStore } from "@/lib/store"

export function AccountScreen() {
  return (
    <Authed>
      <AccountBody />
    </Authed>
  )
}

function AccountBody() {
  const { session, signOut } = useStore()
  const router = useRouter()

  return (
    <Screen>
      <main className="px-5 pt-8">
        <p className="text-sm text-muted-foreground">Account</p>
        <h1 className="font-display text-4xl leading-none">{session?.fullName}</h1>
        <p className="mt-2 text-sm text-muted-foreground">+91 {session?.mobile}</p>

        <section className="mt-8 rounded-[1.4rem] border border-border bg-card px-4 py-4">
          <h2 className="text-sm font-semibold">On this phone</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-muted-foreground">
            <li>City rate cards for civil work, interiors, renovation, and MEP.</li>
            <li>Three full-scope prices, with the lowest marked.</li>
            <li>A mobilisation hold saved locally, with the 1% fee shown on the contractor’s side.</li>
          </ul>
        </section>
        <section className="mt-3 rounded-[1.4rem] border border-border bg-card px-4 py-4">
          <h2 className="text-sm font-semibold">Comes next</h2>
          <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-muted-foreground">
            <li>Contractor sign-in, KYC, and live bids.</li>
            <li>SMS one-time codes.</li>
            <li>A licensed payment partner for the milestone wallet.</li>
          </ul>
        </section>

        <Button
          type="button"
          variant="outline"
          className="mt-8 h-12 w-full rounded-2xl text-base"
          onClick={() => {
            signOut()
            router.replace("/")
          }}
        >
          Sign out
        </Button>
        <p className="mt-4 pb-4 text-xs leading-relaxed text-muted-foreground">
          Projects stay on this phone for the number you used. Signing out does not delete them.
        </p>
      </main>
    </Screen>
  )
}
