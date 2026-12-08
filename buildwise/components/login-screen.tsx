"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Mark } from "@/components/mark"
import { Boot } from "@/components/shell"
import { DEMO_OTP, validateMobile, validateName } from "@/lib/pricing"
import { useStore } from "@/lib/store"

export function LoginScreen() {
  const { session, profileName, signIn } = useStore()
  const router = useRouter()
  const [name, setName] = useState("")
  const [mobile, setMobile] = useState("")
  const [otp, setOtp] = useState("")
  const [sent, setSent] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [error, setError] = useState("")
  const firstBox = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (session) router.replace("/home")
  }, [session, router])

  useEffect(() => {
    if (!sent || seconds === 0) return
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [sent, seconds])

  if (session) return <Boot />

  function sendCode() {
    const nextName = name.trim()
    if (!validateName(nextName)) {
      setError("Enter your name, between 2 and 80 characters.")
      return
    }
    if (!validateMobile(mobile)) {
      setError("Enter a 10-digit Indian mobile number.")
      return
    }
    const known = profileName(mobile)
    if (known && name.trim() === "") setName(known)
    setError("")
    setSent(true)
    setAttempts(0)
    setOtp("")
    setSeconds(60)
    window.setTimeout(() => firstBox.current?.focus(), 50)
  }

  function verify() {
    if (attempts >= 3) {
      setError("Request a new code to try again.")
      return
    }
    if (otp !== DEMO_OTP) {
      const next = attempts + 1
      setAttempts(next)
      setError(
        next >= 3
          ? "That code does not match. Request a new one."
          : `That code does not match. ${3 - next} attempts left.`,
      )
      return
    }
    signIn({ fullName: name.trim(), mobile })
    router.replace("/home")
  }

  return (
    <main className="flex min-h-dvh flex-col px-5 pt-12 pb-8">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Mark />
      </div>
      <p className="mt-8 text-sm font-semibold tracking-[0.14em] text-primary uppercase">Buildwise</p>
      <h1 className="font-display mt-3 text-[2.65rem] leading-[1.02] text-balance">
        Know the cost before the work begins.
      </h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
        A city rate card prices the job. You compare full-scope bids. You fund each stage only after you approve it.
      </p>

      <form
        className="mt-8 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (!sent) sendCode()
          else verify()
        }}
      >
        <label className="grid gap-1.5 text-sm font-medium">
          Your name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            className="h-12 rounded-2xl border border-border bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
            placeholder="Asha Menon"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Mobile number
          <span className="flex h-12 overflow-hidden rounded-2xl border border-border bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/40">
            <span className="grid place-items-center px-3 text-muted-foreground">+91</span>
            <input
              value={mobile}
              onChange={(event) => {
                const digits = event.target.value.replace(/\D/g, "").slice(0, 10)
                setMobile(digits)
                const known = profileName(digits)
                if (known) setName(known)
              }}
              inputMode="numeric"
              autoComplete="tel"
              className="min-w-0 flex-1 bg-transparent pr-3 text-base outline-none"
              placeholder="9876543210"
            />
          </span>
        </label>

        {sent ? (
          <div className="rounded-2xl bg-[#f3e4d4] px-4 py-3 text-sm leading-relaxed">
            <p className="font-medium">Your code is {DEMO_OTP}</p>
            <p className="mt-1 text-muted-foreground">
              SMS is not connected yet, so the code stays on this screen.
              {seconds > 0 ? ` You can request another in 0:${String(seconds).padStart(2, "0")}.` : " You can request another now."}
            </p>
          </div>
        ) : null}

        {sent ? (
          <div>
            <p className="mb-2 text-sm font-medium">6-digit code</p>
            <div className="flex gap-2">
              {Array.from({ length: 6 }, (_, index) => (
                <input
                  key={index}
                  ref={index === 0 ? firstBox : undefined}
                  inputMode="numeric"
                  aria-label={`Digit ${index + 1}`}
                  value={otp[index] ?? ""}
                  className="h-12 w-full rounded-xl border border-border bg-card text-center text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
                  onChange={(event) => {
                    const digit = event.target.value.replace(/\D/g, "").slice(-1)
                    const next = otp.split("")
                    next[index] = digit
                    const joined = next.join("").slice(0, 6)
                    setOtp(joined)
                    const sibling = event.target.nextElementSibling
                    if (digit && sibling instanceof HTMLInputElement) sibling.focus()
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Backspace" && !otp[index]) {
                      const sibling = event.currentTarget.previousElementSibling
                      if (sibling instanceof HTMLInputElement) sibling.focus()
                    }
                  }}
                  onPaste={(event) => {
                    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
                    if (!pasted) return
                    event.preventDefault()
                    setOtp(pasted)
                  }}
                />
              ))}
            </div>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="h-12 rounded-2xl text-base">
          {sent ? "Continue" : "Send code"}
        </Button>
        {sent ? (
          <button
            type="button"
            disabled={seconds > 0 && attempts < 3}
            onClick={sendCode}
            className="h-11 text-sm font-medium text-primary disabled:text-muted-foreground"
          >
            Request a new code
          </button>
        ) : null}
      </form>
      <p className="mt-auto pt-8 text-xs leading-relaxed text-muted-foreground">
        Homeowners use Buildwise free for the estimate, the bids, and milestone tracking. Contractors pay a fee only when a stage is released.
      </p>
    </main>
  )
}
