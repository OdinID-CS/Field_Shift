"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Droplets,
  Leaf,
  MapPin,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Sprout,
} from "lucide-react";
import { AppNav } from "@/components/AppNav";
import { useAppShell } from "@/components/I18nProvider";
import { ASHANTI_PILOT_CELLS, DEFAULT_FARM_AREA_HA } from "@/constants/ashanti-pilot";
import type { ChatResultCard } from "@/lib/chat-pipeline";
import type { ClimateStressId } from "@/lib/stress";

type StressOptionId = Exclude<ClimateStressId, "custom">;

interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  resultCard?: ChatResultCard | null;
  modelUsed?: string;
}

const STRESS_PILLS: Array<{ id: StressOptionId; labelEn: string; labelTw: string }> = [
  { id: "baseline", labelEn: "Normal Season", labelTw: "Bere Pa" },
  { id: "moderate_drought", labelEn: "Dry -20%", labelTw: "Nsuo Kakra -20%" },
  { id: "severe_heat_drought", labelEn: "Heat & Drought", labelTw: "Ahohuru & Ɔpɛ" },
  { id: "intense_rainfall", labelEn: "Heavy Rain +20%", labelTw: "Nsuo Kɛseɛ +20%" },
];

const STARTER_PROMPTS = [
  {
    en: "What should I plant in Ejura if early rains are late?",
    tw: "Nnɔbae bɛn na eye ma Ejura sɛ nsuo tɔ kyɛ a?",
  },
  {
    en: "How do I cut urea fertilizer costs on a 2 ha maize plot?",
    tw: "Mɛyɛ dɛn atew urea sika so wɔ m'afuw hekta 2 mu?",
  },
  {
    en: "Compare cowpea vs mucuna rotation under heat stress.",
    tw: "Fa cowpea ne mucuna toto ho wɔ ahohuru bere mu.",
  },
];

function AdvisorChatContent() {
  const t = useTranslations("advisor");
  const { locale } = useAppShell();
  const searchParams = useSearchParams();

  const [cellId, setCellId] = useState<string>(() => {
    const initialCell = searchParams.get("cellId");
    if (initialCell && ASHANTI_PILOT_CELLS.some((c) => c.cell_id === initialCell)) {
      return initialCell;
    }
    return "ASH_R05_C05";
  });
  const [farmAreaHa, setFarmAreaHa] = useState<number>(DEFAULT_FARM_AREA_HA);
  const [stressId, setStressId] = useState<StressOptionId>("baseline");
  const [showContext, setShowContext] = useState<boolean>(false);

  const [input, setInput] = useState<string>("");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>(() => [
    {
      id: "welcome-msg",
      role: "assistant",
      content:
        locale === "tw"
          ? "Akwaaba! Me yɛ ScalarField Afuw Afotuo. Kyerɛ me wo mpɔtam, nsuo haw, anaa nnɔbae a wopɛ sɛ wodua — mɛma wo nhyehyɛe a egyina NASA satellite nsɛm so."
          : "Akwaaba! I am ScalarField Advisor. Ask me what crop rotation protects your soil, saves urea, or holds up best under late rains in Ashanti — in English or Twi.",
      resultCard: null,
    },
  ]);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const prefillSentRef = useRef<boolean>(false);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length, isSending]);

  const sendMessageText = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessageItem = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = messages
      .filter((m) => m.id !== "welcome-msg")
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextHistory,
          context: {
            cellId,
            stressId,
            farmAreaHa,
            language: locale,
          },
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        reply?: string;
        modelUsed?: string;
        resultCard?: ChatResultCard | null;
      };

      const replyText =
        data.reply?.trim() ||
        "I checked your Ashanti plot conditions. Please pick a rotation in Farm Studio or try asking about maize-cowpea relay under drought.";

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: replyText,
          resultCard: data.resultCard ?? null,
          modelUsed: data.modelUsed,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-err-${Date.now()}`,
          role: "assistant",
          content:
            locale === "tw"
              ? "Intanɛt nni hɔ anaa amanneɛbɔ no ankɔ yiye. Wubetumi akɔ Adwumayɛbea (Farm Studio) a ɛyɛ adwuma offline."
              : "Connection paused while contacting the advisor service. You can still inspect full seasonal plans offline in Farm Studio.",
          resultCard: null,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  useEffect(() => {
    const initialQuery = searchParams.get("q");
    if (initialQuery && !prefillSentRef.current) {
      prefillSentRef.current = true;
      void sendMessageText(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeCell =
    ASHANTI_PILOT_CELLS.find((c) => c.cell_id === cellId) ?? ASHANTI_PILOT_CELLS[0];

  return (
    <>
      <AppNav />
      <main className="sf-page-main min-h-[calc(100dvh-var(--nav-h))]">
        <div className="container mx-auto max-w-4xl">
          {/* Header & Collapsible Plot Context */}
          <section className="mb-4 rounded-[26px] border border-[#E5E9F0] bg-white p-5 shadow-[0_6px_18px_rgba(23,23,23,0.05)] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F8EE] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-[#006B35] uppercase">
                  <Sparkles size={13} aria-hidden="true" />
                  {t("badge")}
                </span>
                <h1 className="display-md mt-2 text-[#171717]">{t("title")}</h1>
                <p className="mt-1 max-w-2xl text-sm text-[#52525B]">{t("subtitle")}</p>
              </div>

              <button
                type="button"
                onClick={() => setShowContext((prev) => !prev)}
                aria-expanded={showContext}
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E9F0] bg-[#F3F5F8] px-3.5 py-2 text-xs font-semibold text-[#171717] transition hover:border-[#009E4F] hover:bg-[#E6F8EE]"
              >
                <SlidersHorizontal size={14} className="text-[#009E4F]" aria-hidden="true" />
                <span>
                  {activeCell.cell_id} · {farmAreaHa.toFixed(1)} ha
                </span>
              </button>
            </div>

            {showContext && (
              <div className="mt-4 grid gap-4 border-t border-[#E5E9F0] pt-4 sm:grid-cols-3">
                <div className="sf-field">
                  <label htmlFor="advisor-cell">{t("cellLabel")}</label>
                  <select
                    id="advisor-cell"
                    value={cellId}
                    onChange={(e) => setCellId(e.target.value)}
                    className="input-select"
                  >
                    {ASHANTI_PILOT_CELLS.map((cell) => (
                      <option key={cell.cell_id} value={cell.cell_id}>
                        {cell.cell_id} · {cell.region_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sf-field">
                  <label htmlFor="advisor-area">
                    {t("areaLabel")}: {farmAreaHa.toFixed(1)} ha
                  </label>
                  <input
                    id="advisor-area"
                    type="range"
                    min={0.5}
                    max={25}
                    step={0.5}
                    value={farmAreaHa}
                    onChange={(e) => setFarmAreaHa(Number(e.target.value))}
                    className="slider-input mt-2"
                  />
                </div>

                <div className="sf-field">
                  <span className="text-xs font-semibold text-[#171717]">{t("stressLabel")}</span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {STRESS_PILLS.map((pill) => {
                      const active = pill.id === stressId;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setStressId(pill.id)}
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            active
                              ? "bg-[#009E4F] text-white"
                              : "bg-[#F3F5F8] text-[#52525B] hover:bg-[#E6F8EE] hover:text-[#006B35]"
                          }`}
                        >
                          {locale === "tw" ? pill.labelTw : pill.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Main Conversation Card */}
          <section
            aria-label="Farmer Advisor Chat Thread"
            className="flex flex-col rounded-[26px] border border-[#E5E9F0] bg-white shadow-[0_6px_18px_rgba(23,23,23,0.05)]"
          >
            {/* Quick Starter Prompts */}
            <div className="flex flex-nowrap gap-2 overflow-x-auto border-b border-[#E5E9F0] px-4 py-3 sm:px-6">
              {STARTER_PROMPTS.map((item) => {
                const promptText = locale === "tw" ? item.tw : item.en;
                return (
                  <button
                    key={promptText}
                    type="button"
                    onClick={() => void sendMessageText(promptText)}
                    className="shrink-0 whitespace-nowrap rounded-full border border-[#E5E9F0] bg-[#F3F5F8] px-3.5 py-1.5 text-xs font-semibold text-[#171717] transition hover:border-[#009E4F] hover:bg-[#E6F8EE] hover:text-[#006B35]"
                  >
                    {promptText}
                  </button>
                );
              })}
            </div>

            {/* Messages Scroll Area */}
            <div className="flex max-h-[54dvh] min-h-[340px] flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-[22px] px-4 py-3 text-sm leading-relaxed sm:max-w-[78%] ${
                        isUser
                          ? "rounded-br-md bg-[#171717] text-white"
                          : "rounded-bl-md border border-[#E5E9F0] bg-[#F3F5F8] text-[#171717]"
                      }`}
                    >
                      {!isUser && (
                        <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#009E4F] uppercase">
                          <Sprout size={13} aria-hidden="true" />
                          <span>ScalarField Advisor</span>
                        </div>
                      )}
                      <p className="whitespace-pre-line">{msg.content}</p>
                    </div>

                    {/* Grounded Result Card */}
                    {msg.resultCard && (
                      <article className="w-full max-w-[92%] rounded-[22px] border border-[#009E4F]/30 bg-[#E6F8EE]/65 p-4 sm:max-w-[82%]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#009E4F] px-3 py-1 text-[11px] font-bold text-white">
                            <CheckCircle2 size={12} aria-hidden="true" />
                            {t("topPickLabel")}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#52525B]">
                            <MapPin size={12} className="text-[#009E4F]" aria-hidden="true" />
                            {msg.resultCard.cellId} · {msg.resultCard.stressLabel}
                          </span>
                        </div>

                        <h2 className="mt-2.5 text-base font-bold text-[#171717]">
                          {msg.resultCard.topStrategyName}
                        </h2>
                        <p className="text-xs font-medium text-[#52525B]">
                          {msg.resultCard.topStrategySequence}
                        </p>

                        <div className="mt-3 grid grid-cols-3 gap-2">
                          <div className="rounded-xl bg-white p-2.5">
                            <p className="text-[10px] font-bold tracking-wide text-[#71717A] uppercase">
                              Fit Score
                            </p>
                            <p className="mt-0.5 text-sm font-bold text-[#171717]">
                              {Math.round(msg.resultCard.topBaseScore * 100)}/100
                            </p>
                            <p className="text-[11px] font-semibold text-[#009E4F]">
                              {Math.round(msg.resultCard.topProbabilityFirst * 100)}% #1 win
                            </p>
                          </div>

                          <div className="rounded-xl bg-white p-2.5">
                            <p className="text-[10px] font-bold tracking-wide text-[#71717A] uppercase">
                              {t("ureaLabel")}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-sm font-bold text-[#006B35]">
                              <Leaf size={13} aria-hidden="true" />
                              {msg.resultCard.ureaSavingsKgPerHa} kg/ha
                            </p>
                            <p className="text-[11px] text-[#52525B]">
                              ~{Math.max(1, Math.round(msg.resultCard.ureaSavingsKgPerHa / 50))} bags/ha
                            </p>
                          </div>

                          <div className="rounded-xl bg-white p-2.5">
                            <p className="text-[10px] font-bold tracking-wide text-[#71717A] uppercase">
                              {t("lowestRegretLabel")}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1 text-xs font-bold text-[#171717]">
                              <ShieldCheck size={13} className="text-[#009E4F]" aria-hidden="true" />
                              {msg.resultCard.lowestRegretCode}
                            </p>
                            <p className="text-[11px] text-[#52525B]">
                              Gap {Math.round(msg.resultCard.lowestMaxRegret * 100)}%
                            </p>
                          </div>
                        </div>

                        <p className="mt-2.5 flex items-start gap-1.5 text-[11px] text-[#52525B]">
                          <Droplets size={13} className="mt-0.5 shrink-0 text-[#009E4F]" aria-hidden="true" />
                          <span>{msg.resultCard.scaleHonestySummary}</span>
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <Link
                            href="/workspace?tab=compare"
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#009E4F]"
                          >
                            <Compass size={13} aria-hidden="true" />
                            <span>{t("openInStudio")}</span>
                            <ArrowRight size={12} aria-hidden="true" />
                          </Link>
                          <Link
                            href="/sms-ussd"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E9F0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#171717] transition hover:border-[#009E4F] hover:text-[#006B35]"
                          >
                            <Smartphone size={13} aria-hidden="true" />
                            <span>{t("openInSms")}</span>
                          </Link>
                        </div>
                      </article>
                    )}
                  </div>
                );
              })}

              {isSending && (
                <div className="flex items-start">
                  <div className="rounded-[22px] rounded-bl-md border border-[#E5E9F0] bg-[#F3F5F8] px-4 py-3 text-xs font-semibold text-[#006B35]">
                    {t("sending")}
                  </div>
                </div>
              )}
              <div ref={threadEndRef} />
            </div>

            {/* Message Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessageText(input);
              }}
              className="border-t border-[#E5E9F0] p-3 sm:p-4"
            >
              <div className="flex items-center gap-2 rounded-full border border-[#E5E9F0] bg-[#F3F5F8] p-1.5 pl-4 focus-within:border-[#009E4F] focus-within:bg-white">
                <label htmlFor="advisor-input" className="sr-only">
                  {t("inputPlaceholder")}
                </label>
                <input
                  id="advisor-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("inputPlaceholder")}
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#171717] outline-none placeholder:text-[#71717A]"
                />
                <button
                  type="submit"
                  disabled={isSending || input.trim().length === 0}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#009E4F] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#007A3D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>{t("send")}</span>
                  <Send size={13} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 px-2 text-[11px] text-[#71717A]">{t("disclaimer")}</p>
            </form>
          </section>
        </div>
      </main>
    </>
  );
}

export default function AdvisorPage() {
  return (
    <Suspense
      fallback={
        <>
          <AppNav />
          <main className="sf-page-main min-h-[calc(100dvh-var(--nav-h))]">
            <div className="container mx-auto max-w-4xl">
              <div className="rounded-[26px] border border-[#E5E9F0] bg-white p-8 text-sm text-[#52525B]">
                Loading ScalarField Advisor...
              </div>
            </div>
          </main>
        </>
      }
    >
      <AdvisorChatContent />
    </Suspense>
  );
}
