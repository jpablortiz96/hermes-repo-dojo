"use client";

import { ArrowRight, Sparkles, AlertCircle, Zap } from "lucide-react";

interface BeforeAfterProps {
  before: string[];
  after: string[];
  improvementClaim: string;
  skillsUsed?: string[];
}

export default function BeforeAfter({ before, after, improvementClaim, skillsUsed = [] }: BeforeAfterProps) {
  return (
    <div className="glass rounded-2xl p-6 md:p-8">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-5 h-5 text-dojo-glow" />
        <h3 className="text-lg font-semibold text-white">Before vs After</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-dojo-950/50 rounded-xl p-5 border border-white/5">
          <h4 className="text-gray-400 text-sm font-medium mb-3 uppercase tracking-wider">Before</h4>
          {before.length > 0 ? (
            <ul className="space-y-2">
              {before.map((item, idx) => (
                <li key={idx} className="text-gray-300 text-sm flex items-start gap-2">
                  <span className="text-gray-500 mt-1">•</span>
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>No generic steps listed</span>
            </div>
          )}
        </div>

        <div className="bg-dojo-950/50 rounded-xl p-5 border border-dojo-accent/20">
          <h4 className="text-dojo-glow text-sm font-medium mb-3 uppercase tracking-wider">After</h4>
          {after.length > 0 ? (
            <ul className="space-y-2">
              {after.map((item, idx) => (
                <li key={idx} className="text-white text-sm flex items-start gap-2">
                  <ArrowRight className="w-4 h-4 text-dojo-accent mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex items-center gap-2 text-gray-500 text-sm">
              <AlertCircle className="w-4 h-4" />
              <span>No optimized steps listed</span>
            </div>
          )}
        </div>
      </div>

      {skillsUsed.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {skillsUsed.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dojo-accent/10 text-dojo-glow text-xs font-medium border border-dojo-accent/20"
            >
              <Zap className="w-3 h-3" />
              {skill}
            </span>
          ))}
        </div>
      )}

      {improvementClaim ? (
        <div className="text-center">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-dojo-accent/20 text-dojo-glow text-sm font-semibold border border-dojo-accent/30">
            <Sparkles className="w-4 h-4" />
            {improvementClaim}
          </span>
        </div>
      ) : (
        <div className="text-center text-gray-500 text-sm">
          No improvement claim returned
        </div>
      )}
    </div>
  );
}
