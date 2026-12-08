"use client"

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react"

import type { Project } from "@/lib/pricing"

const KEY = "buildwise.v1"

export type Session = {
  fullName: string
  mobile: string
}

type Disk = {
  session: Session | null
  profiles: Record<string, string>
  projectsByPhone: Record<string, Project[]>
}

type StoreValue = {
  session: Session | null
  projects: Project[]
  profileName: (mobile: string) => string
  signIn: (session: Session) => void
  signOut: () => void
  saveProject: (project: Project) => void
  updateProject: (id: string, updater: (project: Project) => Project) => void
}

const StoreContext = createContext<StoreValue | null>(null)
const listeners = new Set<() => void>()

function emptyDisk(): Disk {
  return { session: null, profiles: {}, projectsByPhone: {} }
}

const SERVER_DISK = emptyDisk()
let snapshot = SERVER_DISK
let snapshotRaw: string | null | undefined

function readSnapshot(): Disk {
  const raw = localStorage.getItem(KEY)
  if (raw === snapshotRaw) return snapshot
  snapshotRaw = raw
  if (!raw) {
    snapshot = emptyDisk()
    return snapshot
  }
  try {
    const parsed = JSON.parse(raw) as Partial<Disk>
    snapshot = {
      session: parsed.session ?? null,
      profiles: parsed.profiles ?? {},
      projectsByPhone: parsed.projectsByPhone ?? {},
    }
  } catch {
    snapshot = emptyDisk()
  }
  return snapshot
}

function commit(disk: Disk) {
  const raw = JSON.stringify(disk)
  localStorage.setItem(KEY, raw)
  snapshot = disk
  snapshotRaw = raw
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const disk = useSyncExternalStore(subscribe, readSnapshot, () => SERVER_DISK)

  const value = useMemo<StoreValue>(() => {
    const projects = disk.session ? (disk.projectsByPhone[disk.session.mobile] ?? []) : []
    return {
      session: disk.session,
      projects,
      profileName: (mobile) => disk.profiles[mobile] ?? "",
      signIn: (session) => {
        const current = readSnapshot()
        commit({
          ...current,
          session,
          profiles: { ...current.profiles, [session.mobile]: session.fullName },
        })
      },
      signOut: () => commit({ ...readSnapshot(), session: null }),
      saveProject: (project) => {
        const current = readSnapshot()
        const phone = current.session?.mobile
        if (!phone) return
        const list = current.projectsByPhone[phone] ?? []
        const exists = list.some((item) => item.id === project.id)
        const next = exists ? list.map((item) => (item.id === project.id ? project : item)) : [project, ...list]
        commit({
          ...current,
          projectsByPhone: { ...current.projectsByPhone, [phone]: next },
        })
      },
      updateProject: (id, updater) => {
        const current = readSnapshot()
        const phone = current.session?.mobile
        if (!phone) return
        const list = current.projectsByPhone[phone] ?? []
        commit({
          ...current,
          projectsByPhone: {
            ...current.projectsByPhone,
            [phone]: list.map((item) => (item.id === id ? updater(item) : item)),
          },
        })
      },
    }
  }, [disk])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error("useStore must be used within StoreProvider")
  return value
}
