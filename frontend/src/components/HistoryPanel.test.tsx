import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ResearchHistoryEntry } from "../utils/history";
import { HistoryPanel } from "./HistoryPanel";

const sampleEntry: ResearchHistoryEntry = {
  id: "entry-1",
  savedAt: "2026-12-30T10:00:00Z",
  ticker: "RELIANCE.NS",
  companyName: "Reliance Industries Ltd",
  timeframeWeeks: 4,
  riskProfile: "BALANCED",
  direction: "OUTPERFORM",
  probabilityPct: 68,
  currentPrice: 2950,
  portfolioEquityInr: 1000000,
  allocatedPct: 15,
  response: {} as ResearchHistoryEntry["response"],
};

describe("HistoryPanel", () => {
  it("renders empty state when no entries exist", () => {
    render(
      <HistoryPanel
        open={true}
        entries={[]}
        onClose={vi.fn()}
        onSelect={vi.fn()}
        onDelete={vi.fn()}
        onClear={vi.fn()}
      />
    );
    expect(screen.getByText(/No saved runs yet/i)).toBeInTheDocument();
  });

  it("calls onSelect, onDelete, and onClear for saved entries", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onDelete = vi.fn();
    const onClear = vi.fn();

    render(
      <HistoryPanel
        open={true}
        entries={[sampleEntry]}
        onClose={vi.fn()}
        onSelect={onSelect}
        onDelete={onDelete}
        onClear={onClear}
      />
    );

    await user.click(screen.getByText("RELIANCE.NS"));
    expect(onSelect).toHaveBeenCalledWith(sampleEntry);

    await user.click(screen.getByLabelText("Delete RELIANCE.NS history entry"));
    expect(onDelete).toHaveBeenCalledWith("entry-1");

    await user.click(screen.getByText("Clear all"));
    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
