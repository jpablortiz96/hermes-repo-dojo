"use client";

import { CheckCircle, AlertTriangle, HelpCircle, XCircle, AlertCircle } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

const statusConfig = {
  success: { icon: CheckCircle, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20" },
  warning: { icon: AlertTriangle, color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
  failed: { icon: XCircle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
  inferred: { icon: HelpCircle, color: "text-dojo-glow", bg: "bg-dojo-accent/10", border: "border-dojo-accent/20" },
};

export default function SetupTimeline({ result }: { result: AnalyzeResult }) {
  const steps = result.setupTimeline || [];

  return (
    <div className="glass rounded-2xl p-6 md:p-8">
      <h3 className="text-lg font-semibold text-white mb-6">Setup Timeline</h3>

      {steps.length === 0 ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-dojo-950/40 border border-white/5 text-gray-400 text-sm">
          <AlertCircle className="w-5 h-5 text-dojo-glow shrink-0" />
          <span>No setup timeline returned by Hermes. Try running analysis again or use Manual Mode.</span>
        </div>
      ) : (
        <div className="space-y-0">
          {steps.map((step, idx) => {
            const config = statusConfig[step.status] || statusConfig.inferred;
            const Icon = config.icon;
            const isLast = idx === steps.length - 1;
            return (
              <div key={idx} className="relative flex gap-4">
                {!isLast && (
                  <div className="absolute left-[19px] top-10 bottom-0 w-px bg-white/10" />
                )}
                <div
                  className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border ${config.bg} ${config.border}`}
                >
                  <Icon className={`w-5 h-5 ${config.color}`} />
                </div>
                <div className="pb-8">
                  <h4 className="text-white font-medium">{step.step}</h4>
                  <p className="text-gray-400 text-sm mt-1">{step.details}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
