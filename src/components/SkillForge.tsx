"use client";

import { useState } from "react";
import { Wrench, ClipboardCopy, Check, AlertCircle } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

interface SkillForgeProps {
  result: AnalyzeResult;
  onGenerateSkills: () => Promise<void>;
  generated: { copyCommand: string } | null;
}

export default function SkillForge({ result, onGenerateSkills, generated }: SkillForgeProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const skills = result.skillPack || [];

  const handleGenerate = async () => {
    setLoading(true);
    await onGenerateSkills();
    setLoading(false);
  };

  const handleCopy = async () => {
    if (!generated) return;
    await navigator.clipboard.writeText(generated.copyCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass rounded-2xl p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Wrench className="w-5 h-5 text-dojo-glow" />
          <h3 className="text-lg font-semibold text-white">Skill Forge</h3>
        </div>
        <button
          onClick={handleGenerate}
          disabled={loading || !!generated}
          className="px-4 py-2 rounded-lg bg-dojo-accent text-white text-sm font-medium hover:bg-dojo-accent/90 disabled:opacity-60 transition"
        >
          {loading ? "Forging..." : generated ? "Forged" : "Generate Skills"}
        </button>
      </div>

      {skills.length === 0 ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-dojo-950/40 border border-white/5 text-gray-400 text-sm">
          <AlertCircle className="w-5 h-5 text-dojo-glow shrink-0" />
          <span>No skills returned by Hermes. Try running analysis again or use Manual Mode.</span>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          {skills.map((skill) => (
            <div
              key={skill.skillName}
              className="bg-dojo-950/40 rounded-xl p-5 border border-white/5"
            >
              <h4 className="text-white font-semibold mb-1">{skill.skillName}</h4>
              <p className="text-gray-400 text-sm mb-2">{skill.description}</p>
              <div className="text-xs text-dojo-glow font-mono bg-dojo-800/50 inline-block px-2 py-1 rounded">
                Trigger: {skill.trigger}
              </div>
            </div>
          ))}
        </div>
      )}

      {generated && (
        <div className="bg-dojo-950 rounded-xl p-4 border border-dojo-accent/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-dojo-glow font-medium">Copy to Hermes</span>
            <button
              onClick={handleCopy}
              className="p-1.5 rounded-md bg-dojo-800 hover:bg-dojo-700 text-gray-300 transition"
            >
              {copied ? <Check className="w-4 h-4 text-green-400" /> : <ClipboardCopy className="w-4 h-4" />}
            </button>
          </div>
          <pre className="text-xs text-gray-300 font-mono overflow-x-auto">{generated.copyCommand}</pre>
        </div>
      )}
    </div>
  );
}
