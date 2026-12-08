import { Suspense } from "react"

import { Boot } from "@/components/shell"
import { Wizard } from "@/components/wizard"

export default function Page() {
  return (
    <Suspense fallback={<Boot />}>
      <Wizard />
    </Suspense>
  )
}
