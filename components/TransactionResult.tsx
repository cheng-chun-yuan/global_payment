"use client";

import { motion } from "framer-motion";
import type { SettlementState } from "@/hooks/useSettlement";
import { SWIFT_FEE_JPY, SWIFT_TIME_DAYS, truncateHash } from "@/lib/mock-data";

interface TransactionResultProps {
  settlement: SettlementState;
  onReset: () => void;
}

export function TransactionResult({ settlement, onReset }: TransactionResultProps) {
  const { elapsed, amountJpy, amountTwd, rate, fee, txHash } = settlement;
  const elapsedSeconds = (elapsed / 1000).toFixed(1);

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Success check */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
        className="flex justify-center mb-6"
      >
        <div className="h-20 w-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center">
          <svg className="h-10 w-10 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
      </motion.div>

      {/* Title */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-center mb-8"
      >
        <h2 className="text-2xl font-bold text-white mb-1">Payment Settled</h2>
        <p className="text-zinc-400 text-sm">
          Japan → Taiwan · Stablecoin Settlement Complete
        </p>
      </motion.div>

      {/* Transaction details card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-xl border border-zinc-800 bg-zinc-900/80 backdrop-blur-sm p-6 space-y-5"
      >
        {/* Amount */}
        <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
          <div>
            <div className="text-xs text-zinc-500 mb-1">Sent</div>
            <div className="text-xl font-mono font-bold text-white">
              ¥{amountJpy.toLocaleString()}
            </div>
          </div>
          <div className="text-2xl text-zinc-600">→</div>
          <div className="text-right">
            <div className="text-xs text-zinc-500 mb-1">Received</div>
            <div className="text-xl font-mono font-bold text-emerald-400">
              NT${amountTwd.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </div>
          </div>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-zinc-500 mb-0.5">Exchange Rate</div>
            <div className="text-sm font-mono text-white">1 JPY = {rate.toFixed(4)} TWD</div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-0.5">Settlement Fee</div>
            <div className="text-sm font-mono text-white">¥{fee.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-0.5">Settlement Time</div>
            <div className="text-sm font-mono text-white">{elapsedSeconds}s</div>
          </div>
          <div>
            <div className="text-xs text-zinc-500 mb-0.5">Network</div>
            <div className="text-sm font-mono text-cyan-400">JPY Stablecoin</div>
          </div>
        </div>

        {/* Tx Hash */}
        <div className="pt-4 border-t border-zinc-800">
          <div className="text-xs text-zinc-500 mb-1">Transaction Hash</div>
          <div className="text-xs font-mono text-cyan-400/80 break-all bg-zinc-800/50 rounded-lg px-3 py-2">
            {txHash}
          </div>
        </div>

        {/* Savings banner */}
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-4">
          <div className="text-xs text-emerald-400 uppercase tracking-wider mb-3 font-medium">
            Savings vs Traditional SWIFT
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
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
            <div>
              <div className="text-lg font-mono font-bold text-emerald-400">
                100%
              </div>
              <div className="text-xs text-zinc-500">Transparent</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* New payment button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-6"
      >
        <button
          onClick={onReset}
          className="w-full rounded-xl border border-zinc-700 py-3 text-sm text-zinc-400 transition-all hover:border-cyan-500/50 hover:text-white hover:bg-zinc-900"
        >
          Send Another Payment
        </button>
      </motion.div>
    </div>
  );
}
