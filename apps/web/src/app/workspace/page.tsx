"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  BookOpen,
  CalendarDays,
  Database,
  MessageCircle,
  Printer,
  Sprout,
} from "lucide-react";
import { AppNav } from "@/components/AppNav";
import { AshantiMapExplorer } from "@/components/AshantiMapExplorer";
import { EvidencePassportDialog } from "@/components/EvidencePassportDialog";
import { GlossaryPopoverBar } from "@/components/GlossaryPopoverBar";
import { ScaleHonestyBanner } from "@/components/ScaleHonestyBanner";
import { StrategyComparisonStudio } from "@/components/StrategyComparisonStudio";
import { VulnerabilityCalendar } from "@/components/VulnerabilityCalendar";
import {
  ASHANTI_PILOT_CELLS,
  DEFAULT_FARM_AREA_HA,
} from "@/constants/ashanti-pilot";
import {
  fetchPilotWorkspaceData,
  getOfflineCellPayload,
  type PilotWorkspacePayload,
} from "@/lib/supabase";
import type { EvidencePassport } from "@/types/database";

type WorkspaceTabId = "compare" | "explore" | "glossary";

function resolveTabParam(value: string | null): WorkspaceTabId {
  if (value === "explore" || value === "glossary" || value === "compare") {
    return value;
  }
  return "compare";
}

function WorkspaceContent() {
  const t = useTranslations("workspace");
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeTab = resolveTabParam(searchParams.get("tab"));
  const [selectedCellId, setSelectedCellId] = useState<string>("ASH_R05_C05");
  const [farmAreaHa, setFarmAreaHa] = useState<number>(DEFAULT_FARM_AREA_HA);
  const [payload, setPayload] = useState<PilotWorkspacePayload>(() =>
    getOfflineCellPayload("ASH_R05_C05"),
  );
  const [activePassport, setActivePassport] = useState<EvidencePassport | null>(null);

  const handleSelectCell = (nextCellId: string) => {
    setSelectedCellId(nextCellId);
    setPayload(getOfflineCellPayload(nextCellId));
  };

  const handleSwitchTab = (nextTab: WorkspaceTabId) => {
    router.replace(`/workspace?tab=${nextTab}`, { scroll: false });
  };

  useEffect(() => {
    let cancelled = false;
    void fetchPilotWorkspaceData(selectedCellId).then((res) => {
      if (!cancelled) {
        setPayload(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedCellId]);

  const sourceBadge =
    payload.source === "supabase"
      ? t("sourceSupabase")
      : payload.source === "cache"
        ? t("sourceCache")
        : t("sourceFixture");

  const tabs: Array<{ id: WorkspaceTabId; label: string; icon: React.ReactNode }> = [
    {
      id: "compare",
      label: t("tabs.compare"),
      icon: <Sprout size={15} aria-hidden="true" />,
    },
    {
      id: "explore",
      label: t("tabs.explore"),
      icon: <CalendarDays size={15} aria-hidden="true" />,
    },
    {
      id: "glossary",
      label: t("tabs.glossary"),
      icon: <BookOpen size={15} aria-hidden="true" />,
    },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleSwitchTab(tabs[(idx + 1) % tabs.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handleSwitchTab(tabs[(idx - 1 + tabs.length) % tabs.length].id);
    }
  };

  return (
    <>
      <AppNav />
      <main className="sf-page-main">
        <div className="container sf-page-stack">
          {/* Page Header */}
          <header className="sf-page-header rounded-[26px] border border-[#E5E9F0] bg-white p-5 shadow-[0_6px_18px_rgba(23,23,23,0.04)] sm:p-6">
            <div>
              <div className="sf-header-meta">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F8EE] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-[#006B35] uppercase">
                  {t("badge")}
                </span>
                <span className="sf-chip">
                  <Database size={12} aria-hidden="true" />
                  <span>{sourceBadge}</span>
                </span>
              </div>
              <h1 className="display-md sf-page-title mt-1">{t("title")}</h1>
              <p className="sf-page-subtitle">{t("subtitle")}</p>
            </div>

            <div className="sf-header-actions sf-no-print flex flex-wrap gap-2">
              <Link
                href={`/advisor?cellId=${encodeURIComponent(selectedCellId)}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#009E4F] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#007A3D]"
              >
                <MessageCircle size={14} aria-hidden="true" />
                <span>Ask Advisor</span>
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-secondary btn-sm"
              >
                <Printer size={15} aria-hidden="true" />
                <span>{t("printSummary")}</span>
              </button>
            </div>
          </header>

          {/* Accessible Single-Row Tablist */}
          <div className="sf-no-print rounded-[22px] border border-[#E5E9F0] bg-white px-4 pt-2 shadow-[0_4px_12px_rgba(23,23,23,0.03)]">
            <div
              role="tablist"
              aria-label="Farm Studio views"
              className="sf-tablist"
            >
              {tabs.map((tab, idx) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`studio-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`studio-panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleSwitchTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className="sf-tab-btn"
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Panel 1: Crop Plans & Climate Stress Test */}
          {activeTab === "compare" && (
            <div
              id="studio-panel-compare"
              role="tabpanel"
              aria-labelledby="studio-tab-compare"
              className="sf-page-stack"
            >
              <StrategyComparisonStudio
                cellId={selectedCellId}
                farmAreaHa={farmAreaHa}
                strategies={payload.strategies}
                passports={payload.passports}
                onOpenPassport={setActivePassport}
              />
            </div>
          )}

          {/* Tab Panel 2: Ashanti Map & Seasonal Calendar */}
          {activeTab === "explore" && (
            <div
              id="studio-panel-explore"
              role="tabpanel"
              aria-labelledby="studio-tab-explore"
              className="sf-page-stack"
            >
              <VulnerabilityCalendar windows={payload.calendarWindows} />
              <AshantiMapExplorer
                selectedCellId={selectedCellId}
                onSelectCell={handleSelectCell}
                cells={payload.cells?.length ? payload.cells : ASHANTI_PILOT_CELLS}
              />
            </div>
          )}

          {/* Tab Panel 3: Scale Honesty & Plain-Language Glossary */}
          {activeTab === "glossary" && (
            <div
              id="studio-panel-glossary"
              role="tabpanel"
              aria-labelledby="studio-tab-glossary"
              className="sf-page-stack"
            >
              <ScaleHonestyBanner
                farmAreaHa={farmAreaHa}
                onChangeFarmArea={setFarmAreaHa}
              />
              <GlossaryPopoverBar />
            </div>
          )}
        </div>
      </main>

      <EvidencePassportDialog
        passport={activePassport}
        onClose={() => setActivePassport(null)}
      />
    </>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <>
          <AppNav />
          <main className="sf-page-main">
            <div className="container">
              <div className="rounded-[26px] border border-[#E5E9F0] bg-white p-8 text-sm text-[#52525B]">
                Loading Field Shift Farm Studio...
              </div>
            </div>
          </main>
        </>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
