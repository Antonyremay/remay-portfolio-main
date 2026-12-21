
import { NextResponse } from "next/server"

const isValidEmail = (email: string) => {
  if (email.length > 254) return false

  const parts = email.split("@")
  if (parts.length !== 2) return false

  const [localPart, domain] = parts
  if (!localPart || !domain) return false

  if (
    localPart.length > 64 ||
    localPart.startsWith(".") ||
    localPart.endsWith(".")
  ) {
    return false
  }

  if (localPart.includes("..") || /\s/.test(email)) return false

  const domainLabels = domain.split(".")
  if (domainLabels.length < 2) return false

  return domainLabels.every(
    (label) =>
      label.length > 0 &&
      label.length <= 63 &&
      /^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/.test(label),
  )
}

export async function POST(request: Request) {
  let payload: unknown

  try {
    payload = await request.json()
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 },
    )
  }

  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json(
      { success: false, message: "Invalid request body." },
      { status: 400 },
    )
  }

  const fields = payload as Record<string, unknown>
  const { name, email, subject, message, website } = fields

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string" ||
    (website !== undefined && typeof website !== "string")
  ) {
    return NextResponse.json(
      { success: false, message: "Please complete all fields." },
      { status: 400 },
    )
  }

  const trimmedName = name.trim()
  const trimmedEmail = email.trim()
  const trimmedSubject = subject.trim()
  const trimmedMessage = message.trim()
  const trimmedWebsite = typeof website === "string" ? website.trim() : ""

  if (trimmedWebsite) {
    return NextResponse.json(
      { success: false, message: "Invalid submission." },
      { status: 400 },
    )
  }

  if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
    return NextResponse.json(
      { success: false, message: "Please complete all fields." },
      { status: 400 },
    )
  }

  if (
    trimmedName.length < 2 ||
    trimmedName.length > 80 ||
    trimmedSubject.length < 2 ||
    trimmedSubject.length > 150 ||
    trimmedMessage.length < 10 ||
    trimmedMessage.length > 3000
  ) {
    return NextResponse.json(
      { success: false, message: "Please check the length of your entries." },
      { status: 400 },
    )
  }

  if (trimmedEmail.length > 120 || !isValidEmail(trimmedEmail)) {
    return NextResponse.json(
      { success: false, message: "Please enter a valid email address." },
      { status: 400 },
    )
  }

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY

  if (!accessKey) {
    console.error(
      "Contact form is unavailable: WEB3FORMS_ACCESS_KEY is not configured.",
    )

    return NextResponse.json(
      {
        success: false,
        message: "The message could not be sent. Please try again later.",
      },
      { status: 500 },
    )
  }

  let providerResponse: Response

  try {
    providerResponse = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: accessKey,
        from_name: trimmedName,
        name: trimmedName,
        email: trimmedEmail,
        replyto: trimmedEmail,
        subject: trimmedSubject,
        message: trimmedMessage,
        botcheck: "",
      }),
    })
  } catch (error) {
    console.error("Contact form provider request failed.", error)

    return NextResponse.json(
      {
        success: false,
        message: "The message could not be sent. Please try again later.",
      },
      { status: 502 },
    )
  }

  let providerResult: unknown

  const providerContentType =
    providerResponse.headers.get("content-type") ?? "unknown"

  try {
    const responseText = await providerResponse.text()
    providerResult = JSON.parse(responseText)
  } catch (error) {
    console.error("Contact form provider returned a non-JSON response.", {
      status: providerResponse.status,
      contentType: providerContentType,
      error: error instanceof Error ? error.message : "Unknown error",
    })

    return NextResponse.json(
      {
        success: false,
        message: "The message could not be sent. Please try again later.",
      },
      { status: 502 },
    )
  }

  if (
    !providerResponse.ok ||
    typeof providerResult !== "object" ||
    providerResult === null ||
    !("success" in providerResult) ||
    providerResult.success !== true
  ) {
    console.error("Contact form provider rejected the submission.", {
      status: providerResponse.status,
      contentType: providerContentType,
    })

    return NextResponse.json(
      {
        success: false,
        message: "The message could not be sent. Please try again later.",
      },
      { status: 502 },
    )
  }

  return NextResponse.json({ success: true })
}
