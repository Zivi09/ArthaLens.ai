import type { AnalysisResponse, ForecastDirection, InvestorProfile } from "../types";

export const HISTORY_STORAGE_KEY = "arthalens_research_history_v1";
const MAX_HISTORY_ITEMS = 20;

export interface ResearchHistoryEntry {
  id: string;
  savedAt: string;
  ticker: string;
  companyName: string;
  timeframeWeeks: number;
  riskProfile: InvestorProfile;
  direction: ForecastDirection;
  probabilityPct: number;
  currentPrice: number;
  portfolioEquityInr: number;
  allocatedPct: number;
  response: AnalysisResponse;
}

export function loadHistory(): ResearchHistoryEntry[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistHistory(entries: ResearchHistoryEntry[]): void {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function saveHistoryEntry(response: AnalysisResponse): ResearchHistoryEntry[] {
  const entry: ResearchHistoryEntry = {
    id: `${response.ticker}-${response.generated_at}-${Math.random().toString(36).slice(2, 7)}`,
    savedAt: response.generated_at || new Date().toISOString(),
    ticker: response.ticker,
    companyName: response.snapshot.company_name,
    timeframeWeeks: response.forecast.timeframe_weeks,
    riskProfile: response.portfolio.risk_profile ?? "BALANCED",
    direction: response.forecast.direction,
    probabilityPct: Math.round(response.forecast.probability * 100),
    currentPrice: response.snapshot.current_price,
    portfolioEquityInr: response.portfolio.total_capital_inr,
    allocatedPct: Math.max(0, 100 - response.portfolio.cash_pct),
    response,
  };

  const existing = loadHistory();
  const next = [entry, ...existing].slice(0, MAX_HISTORY_ITEMS);
  persistHistory(next);
  return next;
}

export function deleteHistoryEntry(id: string): ResearchHistoryEntry[] {
  const next = loadHistory().filter((item) => item.id !== id);
  persistHistory(next);
  return next;
}

export function clearHistory(): ResearchHistoryEntry[] {
  persistHistory([]);
  return [];
}
