"use client";

import { useState, useEffect } from "react";
import { ComplianceBadges } from "./ComplianceBadges";
import {
  SENDER,
  RECIPIENT,
  DEFAULT_AMOUNT_JPY,
} from "@/lib/mock-data";
import { getJpyTwdRate } from "@/lib/exchange-rate";

interface PaymentFormProps {
  onSubmit: (amountJpy: number, amountTwd: number, rate: number) => void;
}

export function PaymentForm({ onSubmit }: PaymentFormProps) {
  const [amountJpy, setAmountJpy] = useState(DEFAULT_AMOUNT_JPY);
  const [rate, setRate] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJpyTwdRate().then((r) => {
      setRate(r);
      setLoading(false);
    });
  }, []);

  const amountTwd = amountJpy * rate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amountJpy > 0 && rate > 0) {
      onSubmit(amountJpy, amountTwd, rate);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-white mb-2">
          Cross-Border Payment
        </h1>
        <p className="text-zinc-400">
          Japan → Taiwan · Stablecoin-Powered Settlement
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Sender */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🇯🇵</span>
            <h2 className="text-lg font-semibold text-white">Sender</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                Company
              </label>
              <input
                type="text"
                value={SENDER.company}
                readOnly
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Bank</label>
              <input
                type="text"
                value={SENDER.bank}
                readOnly
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                Amount (JPY)
              </label>
              <input
                type="text"
                value={`¥${amountJpy.toLocaleString()}`}
                onChange={(e) => {
                  const num = parseInt(
                    e.target.value.replace(/[^0-9]/g, ""),
                    10
                  );
                  if (!isNaN(num)) setAmountJpy(num);
                }}
                className="w-full rounded-lg bg-zinc-800 border border-cyan-500/50 px-3 py-2 text-sm text-cyan-400 font-mono text-lg"
              />
            </div>
          </div>
        </div>

        {/* Recipient */}
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🇹🇼</span>
            <h2 className="text-lg font-semibold text-white">Recipient</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                Company
              </label>
              <input
                type="text"
                value={RECIPIENT.company}
                readOnly
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Bank</label>
              <input
                type="text"
                value={RECIPIENT.bank}
                readOnly
                className="w-full rounded-lg bg-zinc-800 border border-zinc-700 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">
                Converted Amount (TWD)
              </label>
              <div className="w-full rounded-lg bg-zinc-800 border border-emerald-500/50 px-3 py-2 text-sm text-emerald-400 font-mono text-lg">
                {loading ? (
                  <span className="text-zinc-500">Loading rate...</span>
                ) : (
                  `NT$${amountTwd.toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}`
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance + Rate Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <ComplianceBadges />
        {!loading && (
          <div className="text-xs text-zinc-500 font-mono">
            Rate: 1 JPY = {rate.toFixed(4)} TWD
          </div>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || amountJpy <= 0}
        className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-4 text-lg font-semibold text-white transition-all hover:from-cyan-400 hover:to-blue-500 hover:shadow-lg hover:shadow-cyan-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Send Payment →
      </button>
    </form>
  );
}
