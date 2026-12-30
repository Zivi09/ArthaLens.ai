import { beforeEach, describe, expect, it } from "vitest";
import type { AnalysisResponse } from "../types";
import {
  HISTORY_STORAGE_KEY,
  clearHistory,
  deleteHistoryEntry,
  loadHistory,
  saveHistoryEntry,
} from "./history";

function makeMockResponse(ticker = "RELIANCE.NS"): AnalysisResponse {
  return {
    ticker,
    generated_at: "2026-12-30T10:00:00Z",
    snapshot: {
      ticker,
      company_name: "Reliance Industries Ltd",
      sector: "Energy",
      current_price: 2950,
      currency: "INR",
      change_pct_1d: 1.2,
      change_pct_1m: 3.4,
      change_pct_3m: 5.6,
      market_cap_cr: 1990000,
      pe_ratio: 28,
      pb_ratio: 2.3,
      dividend_yield: 0.4,
      beta: 1.05,
      volatility_30d_ann: 18.5,
      benchmark_ticker: "^NSEI",
      benchmark_change_1m: 2.1,
      data_source: "yfinance",
      as_of: "2026-12-30T10:00:00Z",
      is_live: true,
    },
    forecast: {
      ticker,
      timeframe_weeks: 4,
      direction: "OUTPERFORM",
      probability: 0.68,
      confidence_label: "Moderate",
      expected_alpha_range_pct: "+1.5% to +3.5%",
      key_drivers: [],
      key_risks: [],
      invalidators: [],
    },
    portfolio: {
      total_capital_inr: 1000000,
      risk_profile: "BALANCED",
      cash_inr: 850000,
      cash_pct: 85,
      positions: [],
      sector_exposures: {},
      limits: {},
      limit_checks: [],
      stress_tests: [],
      paper_trading_only: true,
    },
  } as unknown as AnalysisResponse;
}

describe("research history storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves and loads history entries", () => {
    const saved = saveHistoryEntry(makeMockResponse("TCS.NS"));
    expect(saved).toHaveLength(1);
    expect(saved[0].ticker).toBe("TCS.NS");
    expect(saved[0].probabilityPct).toBe(68);

    const loaded = loadHistory();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].companyName).toBe("Reliance Industries Ltd");
  });

  it("deletes a single entry and clears all entries", () => {
    saveHistoryEntry(makeMockResponse("RELIANCE.NS"));
    const afterSecond = saveHistoryEntry(makeMockResponse("INFY.NS"));
    expect(afterSecond).toHaveLength(2);

    const afterDelete = deleteHistoryEntry(afterSecond[0].id);
    expect(afterDelete).toHaveLength(1);
    expect(afterDelete[0].ticker).toBe("RELIANCE.NS");

    const afterClear = clearHistory();
    expect(afterClear).toHaveLength(0);
    expect(loadHistory()).toHaveLength(0);
  });

  it("handles corrupted localStorage JSON gracefully", () => {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, "{not-valid-json");
    expect(loadHistory()).toEqual([]);
  });
});
