"use client";

import { Zap, AlertCircle } from "lucide-react";

export default function JudgeDemoMoment({ text }: { text: string }) {
  if (!text) {
    return (
      <div className="glass rounded-2xl p-6 md:p-8 border-glow">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-yellow-400" />
          <h3 className="text-lg font-semibold text-white">Judge Demo Moment</h3>
        </div>
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <AlertCircle className="w-4 h-4" />
          <span>No demo moment returned by Hermes</span>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl p-6 md:p-8 border-glow">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-yellow-400" />
        <h3 className="text-lg font-semibold text-white">Judge Demo Moment</h3>
      </div>
      <p className="text-gray-200 text-base leading-relaxed">{text}</p>
    </div>
  );
}
