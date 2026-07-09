// import { onGetBlogPosts } from '@/actions/landing'
import NavBar from "@/components/navbar";
import { Chatbot } from "@/components/chatbot";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CalendarDays, BellRing, ShieldCheck, Sparkles, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const featureHighlights = [
  {
    title: "Reduce no-shows",
    description: "Send automated reminders before every booking so customers stay on time.",
    icon: BellRing,
  },
  {
    title: "Keep staff aligned",
    description: "Assign appointments based on staff availability and avoid double booking.",
    icon: CalendarDays,
  },
  {
    title: "Track customer history",
    description: "See past appointments, notes, and booking patterns in one place.",
    icon: ShieldCheck,
  },
];

const stats = [
  { value: "24/7", label: "online booking" },
  { value: "3x", label: "fewer missed appointments" },
  { value: "1 view", label: "for schedules and customers" },
];

export default async function Home() {
  return (
    <main className="overflow-hidden">
      <NavBar />
      <section className="relative px-6 pb-16 pt-16 md:px-10 lg:px-16">
        <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_top_left,_rgba(249,196,119,0.45),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(15,23,42,0.10),_transparent_28%),linear-gradient(180deg,_rgba(255,255,255,0.96),_rgba(252,248,239,0.88))]" />
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div className="flex flex-col gap-7">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-orange/20 bg-white/80 px-4 py-2 text-sm font-medium text-orange shadow-sm">
              <Sparkles className="h-4 w-4" />
              Booking software for salons, clinics, consultancies, and repair teams
            </div>
            <div className="space-y-5">
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl md:text-6xl">
                Book appointments online without the scheduling chaos.
              </h1>
              <p className="max-w-xl text-lg leading-8 text-slate-600">
                Give customers a fast booking flow while your team manages staff availability,
                reminders, cancellations, and customer history from one dashboard.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-12 rounded-full bg-orange px-6 text-base font-semibold text-white shadow-lg shadow-orange/20 transition hover:-translate-y-0.5 hover:bg-orange/90">
                <Link href="/dashboard">Get Started</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 rounded-full border-slate-300 bg-white px-6 text-base font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:bg-slate-50"
              >
                <a href="#features">See features</a>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/70 bg-white/80 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.06)] backdrop-blur"
                >
                  <div className="text-2xl font-semibold text-slate-950">{stat.value}</div>
                  <div className="mt-1 text-sm text-slate-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-8 top-10 h-24 w-24 rounded-full bg-orange/20 blur-3xl" />
            <div className="absolute -right-6 bottom-10 h-32 w-32 rounded-full bg-slate-900/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[32px] border border-white/80 bg-white/80 p-4 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur">
              <div className="rounded-[26px] bg-slate-950 p-5 text-white">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Today&apos;s schedule</span>
                  <span className="rounded-full bg-white/10 px-3 py-1">12 bookings</span>
                </div>
                <div className="mt-5 space-y-3">
                  {[
                    ["09:00", "Maya Johnson", "Consultation"],
                    ["11:30", "Ava Patel", "Clinic follow-up"],
                    ["02:00", "Jordan Lee", "Repair estimate"],
                  ].map(([time, name, type]) => (
                    <div key={time} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <div>
                        <div className="font-semibold text-white">{name}</div>
                        <div className="text-sm text-slate-400">{type}</div>
                      </div>
                      <div className="rounded-full bg-orange/15 px-3 py-1 text-sm font-medium text-orange">
                        {time}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 p-5 md:grid-cols-2">
                <div className="rounded-3xl bg-[#f8f3ea] p-5">
                  <div className="text-sm font-medium text-slate-500">Reminder status</div>
                  <div className="mt-2 text-3xl font-semibold text-slate-950">98%</div>
                  <p className="mt-2 text-sm text-slate-600">Customers receive timely confirmations and reminders.</p>
                </div>
                <div className="rounded-3xl bg-slate-100 p-5">
                  <div className="text-sm font-medium text-slate-500">Customer history</div>
                  <div className="mt-2 text-3xl font-semibold text-slate-950">All time</div>
                  <p className="mt-2 text-sm text-slate-600">View past visits, notes, and booking patterns instantly.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section id="features" className="mx-auto max-w-7xl px-6 py-8 md:px-10 lg:px-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Features</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
            Built around the real workflow of appointment-based businesses.
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            The interface is designed to keep the next action obvious, reduce mistakes, and
            make booking and follow-up feel effortless for both customers and staff.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {featureHighlights.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="border-white/70 bg-white/90 shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(15,23,42,0.12)]"
              >
                <CardHeader>
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-orange/10 text-orange">
                    <Icon className="h-6 w-6" />
                  </div>
                  <CardTitle className="text-xl text-slate-950">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="leading-7 text-slate-600">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-6 py-8 md:px-10 lg:px-16">
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            ["1", "Customers book online", "A simple booking experience reduces friction and prevents missed calls."],
            ["2", "Staff availability is checked", "Only open time slots are shown, so scheduling conflicts stay low."],
            ["3", "Reminders go out automatically", "Confirmations, reminders, and cancellations stay organized."],
          ].map(([step, title, description]) => (
            <div key={step} className="rounded-[28px] border border-white/70 bg-white/85 p-6 shadow-[0_20px_50px_rgba(15,23,42,0.08)]">
              <div className="text-sm font-semibold text-orange">Step {step}</div>
              <h3 className="mt-3 text-2xl font-semibold text-slate-950">{title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="value-proposition" className="mx-auto max-w-7xl px-6 py-8 md:px-10 lg:px-16">
        <div className="flex flex-col gap-4 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Why NexSched</p>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
            NexSched: Built to handle your schedule, so you can focus on your craft.
          </h2>
          <p className="mx-auto max-w-3xl text-lg leading-8 text-slate-600">
            From salons and clinics to consultancies, NexSched helps business owners present
            professionally, schedule intelligently, and retain more loyal customers.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Professional Presence",
              description:
                "Share one custom booking link that replaces messy back-and-forth messages and gives clients a polished booking experience from the first click.",
            },
            {
              title: "Intelligent Scheduling",
              description:
                "Let the Availability Engine handle open slots, staff calendars, and conflicts automatically, so you stop juggling schedules manually.",
            },
            {
              title: "Automated Growth",
              description:
                "Use Customer History and retention-friendly workflows to deliver personalized follow-ups that keep clients returning consistently.",
            },
          ].map((card) => (
            <Card
              key={card.title}
              className="flex h-full flex-col justify-between border-white/70 bg-white/90 shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
            >
              <CardHeader>
                <CardTitle className="text-xl text-slate-950">{card.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-6">
                <p className="leading-7 text-slate-600">{card.description}</p>
                <Link
                  href="/sign-up"
                  className="inline-flex w-full items-center justify-center rounded-full border border-orange/20 bg-orange px-4 py-3 text-center font-semibold text-white shadow-lg shadow-orange/20 transition hover:-translate-y-0.5 hover:bg-orange/90"
                >
                  Get Started
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section id="reviews" className="mx-auto max-w-7xl px-6 py-16 md:px-10 lg:px-16">
        <div className="rounded-[32px] bg-slate-950 px-8 py-10 text-white shadow-[0_30px_80px_rgba(15,23,42,0.2)] md:px-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange">Why teams use it</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
                A cleaner booking experience for customers and staff.
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm text-slate-200">
              <Star className="h-4 w-4 fill-orange text-orange" />
              Built for operational clarity
            </div>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              "Reduces missed appointments with proactive reminders.",
              "Makes it easy to manage staff calendars and service slots.",
              "Keeps customer records, notes, and booking history in one place.",
            ].map((item) => (
              <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-5 text-slate-200">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* This adds the floating chatbot trigger */}
      <Chatbot />
    </main>
  );
}
