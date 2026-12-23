"use client"

import React, { useState } from "react"
import Link from "next/link"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth"
import { Eye, EyeOff, FileText, Loader2, Lock, Mail, Phone, Sparkles, TrendingUp, User } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FadeIn } from "@/components/FadeIn"
import { auth } from "@/firebase/client"
import { signUp, signIn } from "@/lib/actions/auth.action"
import { APP_NAME } from "@/constants/site"

type FormType = "sign-in" | "sign-up"

const AuthFormSchema = (type: FormType) => {
  return z.object({
    name:
      type === "sign-up"
        ? z.string().min(3, "Name must be at least 3 characters")
        : z.string().optional(),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  })
}

const FEATURES = [
  {
    icon: FileText,
    title: "Questions from the real job",
    text: "Paste a job description and practise what that employer is likely to ask.",
  },
  {
    icon: Phone,
    title: "Talk to an AI interviewer",
    text: "Answer by voice or text, whichever feels closer to the real thing.",
  },
  {
    icon: TrendingUp,
    title: "Feedback on every answer",
    text: "See what worked and what to fix, saved to your history.",
  },
]

const SAMPLE_BARS = [
  { label: "Answered well", count: 5, pct: 62, color: "bg-emerald-400" },
  { label: "Partial", count: 2, pct: 25, color: "bg-amber-300" },
  { label: "Needs work", count: 1, pct: 13, color: "bg-rose-400" },
]

function friendlyAuthError(error: any, isSignIn: boolean): string {
  switch (error?.code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Incorrect email or password."
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead."
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again."
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again."
    default:
      return (
        error?.message ||
        (isSignIn ? "Could not sign in. Please try again." : "Could not create your account. Please try again.")
      )
  }
}

function IconInput({
  icon: Icon,
  trailing,
  className = "",
  ...props
}: React.ComponentProps<typeof Input> & { icon: React.ElementType; trailing?: React.ReactNode }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <Input
        {...props}
        className={`h-12 rounded-xl border-gray-200 bg-white pl-10 ${trailing ? "pr-11" : ""} text-gray-900 placeholder:text-gray-400 focus-visible:border-indigo-500 focus-visible:ring-indigo-500/30 ${className}`}
      />
      {trailing && <div className="absolute right-2 top-1/2 -translate-y-1/2">{trailing}</div>}
    </div>
  )
}

const AuthForm = ({ type }: { type: FormType }) => {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const formSchema = AuthFormSchema(type)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  })

  const { isSubmitting } = form.formState
  const isSignIn = type === "sign-in"

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const { name, email, password } = values

      if (type === "sign-up") {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)

        const result = await signUp({
          uid: userCredential.user.uid,
          name: name ?? "",
          email,
        })

        if (!result?.success) {
          toast.error(result?.message)
          return
        }

        toast.success("Account created! Please sign in.")
        router.push("/sign-in")
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password)
        const idToken = await userCredential.user.getIdToken()

        if (!idToken) {
          toast.error("Sign in failed. Please try again.")
          return
        }

        // Create the server session (API routes need this cookie)
        const result = await signIn({ email, idToken })

        if (!result?.success) {
          toast.error(result?.message || "Sign in failed. Please try again.")
          return
        }

        toast.success("Welcome back!")
        router.push("/")
      }
    } catch (error: any) {
      console.error(error)
      toast.error(friendlyAuthError(error, isSignIn))
    }
  }

  return (
    <div className="grid min-h-screen bg-white text-gray-900 lg:grid-cols-2">
      {/* ── Brand panel ── */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-12 text-white lg:flex">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-purple-400/30 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <div className="rounded-xl bg-white/15 p-2 backdrop-blur">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold">{APP_NAME}</span>
        </div>

        <div className="relative space-y-8">
          <FadeIn delay={100}>
            <h2 className="text-4xl font-bold leading-tight">
              Practise the interview
              <br />
              before it counts.
            </h2>
            <p className="mt-4 max-w-md text-indigo-100">
              Realistic mock interviews for the role you actually want, with clear feedback after every one.
            </p>
          </FadeIn>

          <ul className="space-y-4">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <FadeIn delay={250 + i * 120} direction="left">
                  <div className="flex gap-4">
                    <div className="mt-0.5 h-10 w-10 flex-shrink-0 rounded-xl bg-white/15 p-2.5 backdrop-blur">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="text-sm text-indigo-100">{text}</p>
                    </div>
                  </div>
                </FadeIn>
              </li>
            ))}
          </ul>

          <FadeIn delay={700}>
            <div className="max-w-sm rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Sample feedback report</p>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs">Example</span>
              </div>
              <div className="mt-4 flex items-center gap-5">
                <div className="text-4xl font-bold">
                  8<span className="text-lg font-medium text-indigo-200">/10</span>
                </div>
                <div className="flex-1 space-y-2">
                  {SAMPLE_BARS.map((b) => (
                    <div key={b.label}>
                      <div className="flex justify-between text-xs text-indigo-100">
                        <span>{b.label}</span>
                        <span>{b.count}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full rounded-full bg-white/15">
                        <div className={`h-1.5 rounded-full ${b.color}`} style={{ width: `${b.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        </div>

        <div className="relative text-sm text-indigo-200">Built for placements and job hunts.</div>
      </div>

      {/* ── Form panel ── */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Brand on small screens */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-2">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold">{APP_NAME}</span>
          </div>

          <FadeIn>
            <h1 className="text-3xl font-bold tracking-tight">
              {isSignIn ? "Welcome back" : "Create your account"}
            </h1>
            <p className="mt-2 text-gray-600">
              {isSignIn
                ? "Sign in to continue practising and see your past interviews."
                : "Start practising in under a minute. It's free to begin."}
            </p>
          </FadeIn>

          <FadeIn delay={120}>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 space-y-5">
                {!isSignIn && (
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700">Name</FormLabel>
                        <FormControl>
                          <IconInput icon={User} placeholder="Your name" autoComplete="name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Email</FormLabel>
                      <FormControl>
                        <IconInput
                          icon={Mail}
                          type="email"
                          placeholder="you@example.com"
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-700">Password</FormLabel>
                      <FormControl>
                        <IconInput
                          icon={Lock}
                          type={showPassword ? "text" : "password"}
                          placeholder={isSignIn ? "Your password" : "At least 6 characters"}
                          autoComplete={isSignIn ? "current-password" : "new-password"}
                          trailing={
                            <button
                              type="button"
                              onClick={() => setShowPassword((s) => !s)}
                              className="rounded-md p-2 text-gray-400 transition-colors hover:text-gray-600"
                              aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-12 w-full rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-base font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isSignIn ? "Signing in..." : "Creating account..."}
                    </>
                  ) : isSignIn ? (
                    "Sign in"
                  ) : (
                    "Create account"
                  )}
                </Button>
              </form>
            </Form>
          </FadeIn>

          <FadeIn delay={220}>
            <p className="mt-8 text-center text-sm text-gray-600">
              {isSignIn ? "New here?" : "Already have an account?"}
              <Link
                href={isSignIn ? "/sign-up" : "/sign-in"}
                className="ml-1 font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                {isSignIn ? "Create an account" : "Sign in"}
              </Link>
            </p>
          </FadeIn>
        </div>
      </div>
    </div>
  )
}

export default AuthForm