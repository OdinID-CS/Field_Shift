"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Compass,
  Droplets,
  Leaf,
  MessageCircle,
  Satellite,
  ShieldCheck,
  Smartphone,
  Sprout,
} from "lucide-react";
import { AppNav } from "@/components/AppNav";
import { useAppShell } from "@/components/I18nProvider";

function FarmlandSatellitePreview() {
  return (
    <svg
      viewBox="0 0 960 320"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full object-cover"
      aria-label="Ashanti Region 30m HLS and SMAP satellite footprint preview"
      role="img"
    >
      <defs>
        <linearGradient id="sf-sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f291c" />
          <stop offset="100%" stopColor="#171717" />
        </linearGradient>
        <linearGradient id="sf-plot-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#009E4F" />
          <stop offset="100%" stopColor="#006B35" />
        </linearGradient>
        <linearGradient id="sf-plot-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00D66B" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#009E4F" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="sf-plot-c" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F9D601" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#C9A800" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      <rect width="960" height="320" fill="url(#sf-sky)" />
      <polygon points="0,40 240,25 270,155 0,175" fill="url(#sf-plot-a)" opacity="0.92" />
      <polygon points="240,25 510,18 535,140 270,155" fill="url(#sf-plot-b)" opacity="0.85" />
      <polygon points="510,18 760,36 775,165 535,140" fill="url(#sf-plot-c)" opacity="0.78" />
      <polygon points="760,36 960,20 960,170 775,165" fill="url(#sf-plot-a)" opacity="0.86" />
      <polygon points="0,175 270,155 290,305 0,320" fill="url(#sf-plot-b)" opacity="0.72" />
      <polygon points="270,155 535,140 555,295 290,305" fill="url(#sf-plot-a)" opacity="0.95" />
      <polygon points="535,140 775,165 790,300 555,295" fill="url(#sf-plot-b)" opacity="0.88" />
      <polygon points="775,165 960,170 960,320 790,300" fill="url(#sf-plot-c)" opacity="0.74" />

      {/* 9km SMAP box */}
      <rect
        x="595"
        y="96"
        width="170"
        height="92"
        rx="8"
        fill="none"
        stroke="#F9D601"
        strokeWidth="2"
        strokeDasharray="6,4"
      />
      <text x="606" y="116" fontSize="11" fill="#F9D601" fontFamily="monospace" fontWeight="700">
        SMAP Soil Box (9 km)
      </text>

      {/* 30m HLS Farm Target */}
      <circle cx="388" cy="195" r="28" fill="rgba(0,214,107,0.18)" stroke="#00D66B" strokeWidth="2.5" />
      <circle cx="388" cy="195" r="6" fill="#FFFFFF" />
      <text x="278" y="242" fontSize="11" fill="#FFFFFF" fontFamily="monospace" fontWeight="700">
        HLS + iSDAsoil Field Match (30 m)
      </text>

      <text x="22" y="28" fontSize="11" fill="rgba(255,255,255,0.78)" fontFamily="monospace">
        ASHANTI CORRIDOR · EJURA–KUMASI 50 × 50 KM PILOT
      </text>
    </svg>
  );
}

export default function HomePage() {
  const t = useTranslations("hero");
  const { locale } = useAppShell();

  const quickPrompts =
    locale === "tw"
      ? [
          "Nnɔbae bɛn na eye ma Ejura sɛ nsuo tɔ kyɛ a?",
          "Mɛyɛ dɛn atew urea sika so wɔ m'afuw mu?",
          "Fa cowpea ne mucuna toto ho wɔ ahohuru bere mu",
        ]
      : [
          "Best maize rotation for Ejura if early rains are late?",
          "How do I save urea fertilizer costs on 2 ha?",
          "Compare cowpea vs mucuna under drought risk",
        ];

  const toolCards = [
    {
      href: "/advisor",
      badge: locale === "tw" ? "Bisa Mprempren" : "Start Here",
      badgeTone: "bg-[#E6F8EE] text-[#006B35]",
      icon: <MessageCircle size={20} className="text-[#009E4F]" aria-hidden="true" />,
      title: locale === "tw" ? "Okuafoɔ Afuw Afotuo" : "AI Crop Advisor Chat",
      body:
        locale === "tw"
          ? "Bisa wo mpɔtam, asase kɛseɛ, anaa nsuo haw wɔ Borɔfo anaa Twi mu. Nya mmuaeɛ ntɛm ara."
          : "Ask about crops, drought risk, or urea savings in English or Ashanti Twi — grounded in live seasonal simulation.",
      cta: locale === "tw" ? "Bue Afotuo" : "Ask Advisor",
    },
    {
      href: "/workspace?tab=compare",
      badge: locale === "tw" ? "Ntotoho & Asase Mfonini" : "Farm Studio",
      badgeTone: "bg-[#FFF9D6] text-[#7A6200]",
      icon: <Compass size={20} className="text-[#009E4F]" aria-hidden="true" />,
      title: locale === "tw" ? "Nnɔbae Nhyehyɛe & Mfonini" : "Planting Plans & Satellite Map",
      body:
        locale === "tw"
          ? "Hwɛ 10-day calendar, Ashanti mfonini, ewiem nsɔhwɛ, ne Kɛseɛ Mu Nokwaredie."
          : "Explore 2,000 Monte Carlo rotation rankings, 36-dekad rainfall strip, 50×50 km map, and pixel scale checks.",
      cta: locale === "tw" ? "Bue Adwumayɛbea" : "Open Farm Studio",
    },
    {
      href: "/sms-ussd",
      badge: "2G Feature Phone",
      badgeTone: "bg-[#E9EDF3] text-[#171717]",
      icon: <Smartphone size={20} className="text-[#009E4F]" aria-hidden="true" />,
      title: "*920*44# USSD & SMS Alerts",
      body:
        locale === "tw"
          ? "Sɔ feature phone *920*44# ne Twi + Borɔfo SMS tiawa (<320 characters) hwɛ."
          : "Test low-bandwidth Africa's Talking USSD menus and compact bilingual SMS/WhatsApp dispatches.",
      cta: locale === "tw" ? "Sɔ USSD Hwɛ" : "Launch 2G Dialer",
    },
    {
      href: "/officer",
      badge: "MoFA / CSIR-CRI",
      badgeTone: "bg-[#E9EDF3] text-[#171717]",
      icon: <ShieldCheck size={20} className="text-[#009E4F]" aria-hidden="true" />,
      title: locale === "tw" ? "Kuayɛ Panin Pon" : "Extension Officer Portal",
      body:
        locale === "tw"
          ? "Kyerɛw akuafoɔ gyinaeɛ na hwɛ afuw mu nsunsuansoɔ ansa na M8 model asesa."
          : "Log plot decisions, grade seasonal farmer outcomes under Postgres RLS, and trigger verification SMS.",
      cta: locale === "tw" ? "Kɔ Panin Pon Mu" : "Open Officer Portal",
    },
  ];

  const stats = [
    {
      value: "30 m",
      label: "NASA HLS & iSDAsoil",
      detail: "Field-level vegetation cover & soil organic carbon",
    },
    {
      value: "36",
      label: "10-Day Dekad Windows",
      detail: "Tracks dry Harmattan transitions & bare soil exposure",
    },
    {
      value: "2,000",
      label: "Monte Carlo Simulations",
      detail: "Minimax regret protects yield under shifting rains",
    },
    {
      value: "*920*44#",
      label: "2G USSD & Offline PWA",
      detail: "Works without smartphones or constant data connection",
    },
  ];

  const steps = [
    {
      num: "01",
      icon: <Sprout size={20} aria-hidden="true" />,
      title: "Share Plot & Goals",
      body: "Pick your Ashanti corridor zone, hectares, and priority — saving water, cutting urea cost, protecting soil, or steady income.",
      tags: ["EN & Twi", "0.5–25 ha"],
    },
    {
      num: "02",
      icon: <CalendarDays size={20} aria-hidden="true" />,
      title: "Stress-Test Seasons",
      body: "Inspect how Maize–Cowpea, Mucuna, or Groundnut rotations hold up against late rains, heatwaves, or intense squalls.",
      tags: ["Minimax Regret", "36 Dekads"],
    },
    {
      num: "03",
      icon: <BookOpen size={20} aria-hidden="true" />,
      title: "Verify Honest Evidence",
      body: "Every recommendation discloses 9 km SMAP limits vs 30 m field pixels, information gaps, and MoFA officer review steps.",
      tags: ["Evidence Passports", "Scale Honesty"],
    },
  ];

  return (
    <>
      <AppNav />
      <main className="bg-[#F3F5F8] text-[#171717]">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[#E5E9F0] pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="hero-bg" aria-hidden="true" />
          <div className="container relative z-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#009E4F]/25 bg-[#E6F8EE] px-3.5 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#009E4F]" aria-hidden="true" />
                  <span className="text-[11px] font-bold tracking-[0.08em] text-[#006B35] uppercase">
                    {t("eyebrow")}
                  </span>
                </div>

                <h1 className="display-xl mt-5 text-[#171717]">
                  {t("titleLead")}{" "}
                  <span className="text-[#009E4F]">{t("titleEmphasis")}</span>
                </h1>

                <p className="body-lg mt-4 max-w-xl text-[#52525B]">{t("subtitle")}</p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href="/advisor" className="btn btn-primary btn-lg">
                    <MessageCircle size={18} aria-hidden="true" />
                    <span>{t("ctaPrimary")}</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                  <Link href="/workspace" className="btn btn-secondary btn-lg">
                    <Compass size={18} aria-hidden="true" />
                    <span>{t("ctaSecondary")}</span>
                  </Link>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#52525B]">
                  <Link
                    href="/sms-ussd"
                    className="inline-flex items-center gap-1.5 hover:text-[#009E4F]"
                  >
                    <Smartphone size={14} className="text-[#009E4F]" aria-hidden="true" />
                    <span>{t("ctaUssd")}</span>
                  </Link>
                  <Link
                    href="/officer"
                    className="inline-flex items-center gap-1.5 hover:text-[#009E4F]"
                  >
                    <ShieldCheck size={14} className="text-[#009E4F]" aria-hidden="true" />
                    <span>{t("ctaOfficer")}</span>
                  </Link>
                </div>
              </div>

              {/* Farmer Advisor Live Preview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-[26px] border border-[#E5E9F0] bg-white p-5 shadow-[0_12px_32px_rgba(23,23,23,0.07)]">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F8EE] px-3 py-1 text-[11px] font-bold text-[#006B35]">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Ejura–Kumasi · Lowest-Regret Pick
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#71717A]">
                      2.0 ha
                    </span>
                  </div>

                  <div className="h-36 overflow-hidden rounded-2xl border border-[#E5E9F0]">
                    <FarmlandSatellitePreview />
                  </div>

                  <div className="mt-4 rounded-2xl bg-[#F3F5F8] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#171717]">
                          Strategy A: Maize → Cowpea Relay
                        </p>
                        <p className="mt-0.5 text-xs text-[#52525B]">
                          Cuts bare Harmattan soil by 32 days &amp; fixes nitrogen
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#009E4F] px-2.5 py-1 text-[11px] font-bold text-white">
                        68% Fit
                      </span>
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[#006B35]">
                        <Leaf size={12} aria-hidden="true" />
                        −2 urea bags/ha
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[#7A6200]">
                        <Droplets size={12} aria-hidden="true" />
                        Dry −20% resilient
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] font-bold tracking-[0.06em] text-[#71717A] uppercase">
                      Ask the Advisor directly
                    </p>
                    <div className="mt-2 flex flex-col gap-1.5">
                      {quickPrompts.map((prompt) => (
                        <Link
                          key={prompt}
                          href={`/advisor?q=${encodeURIComponent(prompt)}`}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#E5E9F0] bg-white px-3 py-2 text-xs font-semibold text-[#171717] transition hover:border-[#009E4F] hover:bg-[#E6F8EE]/60"
                        >
                          <span className="truncate">{prompt}</span>
                          <ArrowRight size={13} className="shrink-0 text-[#009E4F]" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Choose Your Workflow */}
        <section className="py-12 sm:py-16" aria-labelledby="tools-heading">
          <div className="container">
            <div className="mb-7 max-w-2xl">
              <span className="label text-[#009E4F]">ScalarField Platform</span>
              <h2 id="tools-heading" className="display-md mt-1 text-[#171717]">
                One simple advisor for farmers, one complete studio for officers.
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {toolCards.map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group flex flex-col justify-between rounded-[26px] border border-[#E5E9F0] bg-white p-5 shadow-[0_6px_18px_rgba(23,23,23,0.04)] transition hover:-translate-y-0.5 hover:border-[#009E4F]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F3F5F8] group-hover:bg-[#E6F8EE]">
                        {card.icon}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${card.badgeTone}`}>
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#171717]">{card.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">{card.body}</p>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#009E4F]">
                    <span>{card.cta}</span>
                    <ArrowRight size={14} className="transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Earth Observations Dark Feature Band */}
        <section className="bg-[#171717] py-14 text-white sm:py-18" aria-labelledby="challenge-heading">
          <div className="container">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#00D66B] uppercase">
                  <Satellite size={14} aria-hidden="true" />
                  NASA Earth Observations
                </span>
                <h2 id="challenge-heading" className="display-lg mt-2 text-white">
                  Honest scale from orbit to 2-hectare plots.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8]">
                  Shifting onset rains and dry Harmattan spells hit smallholder fields first. ScalarField combines 30 m Landsat/Sentinel vegetation cover and soil carbon with 9 km moisture trends — without pretending a 9 km box sees inside a single plot.
                </p>
                <div className="mt-6">
                  <Link
                    href="/workspace?tab=glossary"
                    className="inline-flex items-center gap-2 rounded-full bg-[#009E4F] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#00D66B] hover:text-[#171717]"
                  >
                    <span>Inspect Scale Honesty &amp; Passports</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[22px] border border-white/10 bg-white/5 p-5"
                  >
                    <p className="font-display text-2xl font-bold text-[#F9D601]">{stat.value}</p>
                    <p className="mt-1 text-sm font-bold text-white">{stat.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">{stat.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* How It Works (3 Pillars) */}
        <section className="py-12 sm:py-16" aria-labelledby="approach-heading">
          <div className="container">
            <div className="mb-8 max-w-2xl">
              <span className="label text-[#009E4F]">{t("aboutLabel")}</span>
              <h2 id="approach-heading" className="display-md mt-1 text-[#171717]">
                {t("aboutTitle")}
              </h2>
              <p className="mt-1.5 text-sm text-[#52525B]">{t("aboutSubtitle")}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {steps.map((step) => (
                <article
                  key={step.num}
                  className="rounded-[26px] border border-[#E5E9F0] bg-white p-6 shadow-[0_6px_18px_rgba(23,23,23,0.04)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E6F8EE] text-[#009E4F]">
                      {step.icon}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#71717A]">{step.num}</span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#171717]">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">{step.body}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {step.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#F3F5F8] px-2.5 py-1 text-[11px] font-semibold text-[#52525B]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#27272A] bg-[#171717] py-10 text-[#E4E4E7]">
        <div className="container flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-display text-base font-bold text-white">
              ScalarField · Field Shift
            </p>
            <p className="max-w-md text-xs text-[#A1A1AA]">
              Evidence-graded crop-rotation decision support for Ashanti, Ghana — powered by NASA Earth observations and local MoFA/CSIR-CRI validation.
            </p>
          </div>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-4 text-xs font-semibold">
            <Link href="/advisor" className="text-[#E4E4E7] hover:text-[#00D66B]">
              Crop Advisor
            </Link>
            <Link href="/workspace" className="text-[#E4E4E7] hover:text-[#00D66B]">
              Farm Studio
            </Link>
            <Link href="/sms-ussd" className="text-[#E4E4E7] hover:text-[#00D66B]">
              SMS / USSD
            </Link>
            <Link href="/officer" className="text-[#E4E4E7] hover:text-[#00D66B]">
              Officer Portal
            </Link>
            <Link href="/login" className="text-[#F9D601] hover:underline">
              PIN Sign In
            </Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
