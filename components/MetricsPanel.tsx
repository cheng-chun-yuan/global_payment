"use client";

import type { SettlementState } from "@/hooks/useSettlement";
import { SWIFT_FEE_JPY, SWIFT_TIME_DAYS, truncateHash } from "@/lib/mock-data";

interface MetricsPanelProps {
  settlement: SettlementState;
  onReset: () => void;
}

function MetricRow({
  label,
  value,
  comparison,
}: {
  label: string;
  value: string;
  comparison?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-zinc-500 uppercase tracking-wider">
        {label}
      </span>
      <span className="text-lg font-mono text-white">{value}</span>
      {comparison && (
        <span className="text-xs text-red-400/70 font-mono">
          SWIFT: {comparison}
        </span>
      )}
    </div>
  );
}

export function MetricsPanel({ settlement, onReset }: MetricsPanelProps) {
  const { phase, elapsed, amountJpy, amountTwd, rate, fee, txHash } =
    settlement;
  const isSettled = phase === "settled" || phase === "zoomIn";
  const elapsedSeconds = (elapsed / 1000).toFixed(1);

  return (
    <div className="flex flex-col gap-6 rounded-xl border border-zinc-800 bg-zinc-900/80 p-6 backdrop-blur-sm min-w-[280px]">
      {/* Status Header */}
      <div className="flex items-center gap-3">
        <div
          className={`h-3 w-3 rounded-full ${
            isSettled
              ? "bg-emerald-500 shadow-lg shadow-emerald-500/50"
              : "bg-cyan-500 animate-pulse"
          }`}
        />
        <span className="text-sm font-medium text-white">
          {isSettled ? "SETTLED" : "Settling..."}
        </span>
      </div>

      {/* Metrics */}
      <div className="space-y-4">
        <MetricRow
          label="Amount"
          value={`¥${amountJpy.toLocaleString()}`}
        />
        <MetricRow
          label="Converted"
          value={`NT$${amountTwd.toLocaleString(undefined, {
            maximumFractionDigits: 0,
          })}`}
        />
        <MetricRow
          label="Exchange Rate"
          value={`1 JPY = ${rate.toFixed(4)} TWD`}
        />
        <MetricRow
          label="Settlement Fee"
          value={`¥${fee.toLocaleString()}`}
          comparison={`¥${SWIFT_FEE_JPY.toLocaleString()}`}
        />
        <MetricRow
          label="Settlement Time"
          value={isSettled ? `${elapsedSeconds}s` : `${elapsedSeconds}s...`}
          comparison={`~${SWIFT_TIME_DAYS} business days`}
        />

        {/* Tx Hash */}
        {txHash && (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-zinc-500 uppercase tracking-wider">
              Transaction Hash
            </span>
            <span className="text-xs font-mono text-cyan-400/80 break-all">
              {truncateHash(txHash)}
            </span>
          </div>
        )}
      </div>

      {/* Savings Summary */}
      {isSettled && (
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4">
          <div className="text-xs text-emerald-400 uppercase tracking-wider mb-2">
            Savings vs Traditional SWIFT
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-lg font-mono font-bold text-emerald-400">
                ¥{(SWIFT_FEE_JPY - fee).toLocaleString()}
              </div>
              <div className="text-xs text-zinc-500">Fee saved</div>
            </div>
            <div>
              <div className="text-lg font-mono font-bold text-emerald-400">
                ~{SWIFT_TIME_DAYS} days
              </div>
              <div className="text-xs text-zinc-500">Time saved</div>
            </div>
          </div>
        </div>
      )}

      {/* New Payment */}
      {isSettled && (
        <button
          onClick={onReset}
          className="w-full rounded-lg border border-zinc-700 py-2 text-sm text-zinc-400 transition-colors hover:border-zinc-500 hover:text-white"
        >
          New Payment
        </button>
      )}
    </div>
  );
}
