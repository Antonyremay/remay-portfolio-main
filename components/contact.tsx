"use client"

import type React from "react"

import { useRef, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Mail, Phone, MapPin, Send, LoaderCircle, CheckCircle2, AlertCircle } from "lucide-react"

export function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [statusMessage, setStatusMessage] = useState("")
  const [emailError, setEmailError] = useState("")
  const submissionInProgress = useRef(false)

  const isValidEmail = (email: string) => {
    if (email.length > 120) return false

    const parts = email.split("@")
    if (parts.length !== 2) return false

    const [localPart, domain] = parts
    if (!localPart || !domain) return false
    if (localPart.length > 64 || localPart.startsWith(".") || localPart.endsWith(".")) return false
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (isSubmitting || submissionInProgress.current) return

    const name = formData.name.trim()
    const email = formData.email.trim()
    const subject = formData.subject.trim()
    const message = formData.message.trim()

    if (!isValidEmail(email)) {
      setEmailError("Please enter a valid email address.")
      return
    }

    setEmailError("")

    if (!name || !email || !subject || !message) {
      setStatus("error")
      setStatusMessage("Please complete all fields before sending.")
      return
    }

    if (
      name.length < 2 ||
      name.length > 80 ||
      subject.length < 2 ||
      subject.length > 150 ||
      message.length < 10 ||
      message.length > 3000
    ) {
      setStatus("error")
      setStatusMessage("Please check the length of your entries.")
      return
    }

    const formPayload = new FormData(e.currentTarget)
    if (formPayload.get("botcheck")) {
      setStatus("error")
      setStatusMessage("Unable to submit your message. Please try again.")
      return
    }

    setIsSubmitting(true)
    submissionInProgress.current = true
    setStatus("idle")
    setStatusMessage("")

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY,
          name,
          from_name: name,
          email,
          replyto: email,
          subject,
          message,
          botcheck: "",
        }),
      })

      const result: unknown = await response.json()

      if (
        !response.ok ||
        typeof result !== "object" ||
        result === null ||
        !("success" in result) ||
        result.success !== true
      ) {
        throw new Error("Submission failed.")
      }

      setStatus("success")
      setStatusMessage("Thank you! Your message has been sent successfully.")
      setFormData({ name: "", email: "", subject: "", message: "" })
    } catch {
      setStatus("error")
      setStatusMessage("The message could not be sent. Please try again later.")
    } finally {
      submissionInProgress.current = false
      setIsSubmitting(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (status !== "idle") {
      setStatus("idle")
      setStatusMessage("")
    }
    if (e.target.name === "email") {
      const email = e.target.value.trim()
      if (emailError && isValidEmail(email)) {
        setEmailError("")
      }
    }
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const contactInfo = [
    {
      icon: Mail,
      label: "Email",
      value: "antonyremane13@gmail.com",
      href: "mailto:antonyremane13@gmail.com",
    },
    {
      icon: Phone,
      label: "Phone",
      value: "+91 7708616344",
      href: "tel:+917708616344",
    },
    {
      icon: MapPin,
      label: "Location",
      value: "Bangalore, India",
      href: null,
    },
  ]

  return (
    <section id="contact" className="py-20 px-6 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-heading font-bold text-foreground mb-4">Contact</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            I'm always open to discussing new opportunities, interesting projects, or collaborating on
            machine learning research. Let's connect and explore how we can work together!
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <h3 className="text-2xl font-heading font-bold text-foreground mb-6">Let's Connect</h3>
            <p className="text-muted-foreground mb-8 leading-relaxed">
              Whether you're looking for a data scientist, have a machine learning project in mind, or want to discuss
              the latest trends in AI, I'd love to hear from you. Here's how you can reach me:
            </p>

            <div className="space-y-6">
              {contactInfo.map((info, index) => (
                <div key={index} className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                      <info.icon className="h-6 w-6 text-accent" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{info.label}</p>
                    {info.href ? (
                      <a href={info.href} className="text-foreground hover:text-accent transition-colors font-medium">
                        {info.value}
                      </a>
                    ) : (
                      <p className="text-foreground font-medium">{info.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-card rounded-lg border border-border">
              <h4 className="font-heading font-bold text-foreground mb-2">Quick Response</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                I typically respond to emails within 24 hours. For urgent consultations or project
                discussions, feel free to call or connect with me on LinkedIn.
              </p>
            </div>

            <div className="mt-6 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg border border-emerald-200 dark:border-emerald-800">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                  Available for freelance projects
                </span>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-xl font-heading font-bold text-card-foreground">Send a Message</CardTitle>
              <CardDescription>Fill out the form below and I'll get back to you as soon as possible.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your name"
                      minLength={2}
                      maxLength={80}
                      disabled={isSubmitting}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      onInvalid={(e) => {
                        if (e.currentTarget.value.trim()) {
                          setEmailError("Please enter a valid email address.")
                        }
                      }}
                      placeholder="your.email@example.com"
                      pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                      maxLength={120}
                      disabled={isSubmitting}
                      aria-invalid={emailError ? "true" : undefined}
                      aria-describedby={emailError ? "email-error" : undefined}
                      required
                    />
                    <p
                      id="email-error"
                      role={emailError ? "alert" : undefined}
                      className="min-h-5 text-xs text-destructive"
                    >
                      {emailError}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="What's this about?"
                    minLength={2}
                    maxLength={150}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell me more about your data science project or inquiry..."
                    rows={5}
                    minLength={10}
                    maxLength={3000}
                    disabled={isSubmitting}
                    required
                  />
                </div>

                <input
                  type="text"
                  name="botcheck"
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                {status !== "idle" && (
                  <div
                    role={status === "error" ? "alert" : "status"}
                    aria-live="polite"
                    className={
                      status === "success"
                        ? "flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300"
                        : "flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                    }
                  >
                    {status === "success" ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    )}
                    <span>{statusMessage}</span>
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="mr-2 h-4 w-4" />
                  )}
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
