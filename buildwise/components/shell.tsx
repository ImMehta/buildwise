"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, type ReactNode } from "react"
import { House, Ruler, UserRound, Wallet } from "lucide-react"

import { cn } from "cn"
import { useStore } from "@/lib/store"

export function Boot() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <p className="font-display text-3xl tracking-tight">Buildwise</p>
    </div>
  )
}

export function Authed({ children }: { children: ReactNode }) {
  const { session } = useStore()
  const router = useRouter()

  useEffect(() => {
    if (!session) router.replace("/")
  }, [session, router])

  if (!session) return <Boot />
  return children
}

const TABS = [
  { href: "/home", label: "Home", icon: House },
  { href: "/new", label: "Estimate", icon: Ruler },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/account", label: "Account", icon: UserRound },
]

export function Screen({
  children,
  tabs = true,
}: {
  children: ReactNode
  tabs?: boolean
}) {
  return (
    <div className={cn("min-h-dvh", tabs && "pb-24")}>
      {children}
      {tabs ? <TabBar /> : null}
    </div>
  )
}

function TabBar() {
  const path = usePathname()
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-[430px] border-t border-border bg-[#f7f1e8]/95 px-2 pb-[max(0.4rem,env(safe-area-inset-bottom))] pt-1 backdrop-blur">
      <ul className="grid grid-cols-4">
        {TABS.map((tab) => {
          const active = path === tab.href || (tab.href === "/new" && path.startsWith("/project"))
          const Icon = tab.icon
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {tab.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
