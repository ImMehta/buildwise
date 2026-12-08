import { estimateProject, validateRequirement, type RequirementInput } from "@/lib/pricing"

export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site")
  if (site && site !== "same-origin" && site !== "none") {
    return Response.json({ error: "Cross-site request refused." }, { status: 403 })
  }

  let body: RequirementInput
  try {
    body = (await request.json()) as RequirementInput
  } catch {
    return Response.json({ error: "Send the project as JSON." }, { status: 400 })
  }

  const errors = validateRequirement(body)
  if (Object.keys(errors).length > 0) {
    return Response.json({ errors }, { status: 400 })
  }

  return Response.json({ estimate: estimateProject(body) })
}
