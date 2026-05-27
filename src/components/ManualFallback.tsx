"use client";

import { useState } from "react";
import { Terminal, ClipboardCopy, Check } from "lucide-react";
import { AnalyzeResult } from "@/lib/types";

interface ManualFallbackProps {
  manualCommand: string;
  error?: string;
  rawPreview?: string;
  onParsed: (result: AnalyzeResult) => void;
}

export default function ManualFallback({ manualCommand, error, rawPreview, onParsed }: ManualFallbackProps) {
  const [jsonInput, setJsonInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [parseError, setParseError] = useState("");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(manualCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleParse = () => {
    try {
      const parsed = JSON.parse(jsonInput) as AnalyzeResult;
      setParseError("");
      onParsed(parsed);
    } catch (e) {
      setParseError("Invalid JSON. Please paste the exact JSON returned by Hermes.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 pb-20 animate-fade-in">
      <div className="glass rounded-2xl p-6 md:p-8 border-glow">
        <div className="flex items-center gap-2 mb-4">
          <Terminal className="w-5 h-5 text-dojo-glow" />
          <h3 className="text-lg font-semibold text-white">Manual Hermes Mode</h3>
        </div>
        <p className="text-gray-300 text-sm mb-4">
          Hermes didn&apos;t return a structured response automatically. Run the command below and paste the JSON output here.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
            <p className="text-red-300 text-xs font-semibold mb-1">Error from automatic mode:</p>
            <p className="text-red-200 text-xs font-mono">{error}</p>
          </div>
        )}

        {rawPreview && (
          <div className="mb-4">
            <p className="text-gray-400 text-xs font-semibold mb-1">Raw output preview (for debug):</p>
            <pre className="bg-dojo-950 rounded-lg p-3 text-xs text-gray-400 overflow-x-auto border border-white/5 max-h-40">
              {rawPreview}
            </pre>
          </div>
        )}

        <div className="relative mb-4">
          <pre className="bg-dojo-950 rounded-lg p-4 text-xs md:text-sm text-gray-300 overflow-x-auto border border-white/10">
            {manualCommand}
          </pre>
          <button
            onClick={handleCopy}
            className="absolute top-2 right-2 p-1.5 rounded-md bg-dojo-800 hover:bg-dojo-700 text-gray-300 transition"
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <ClipboardCopy className="w-4 h-4" />}
          </button>
        </div>

        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder="Paste JSON here..."
          className="w-full h-48 rounded-xl bg-dojo-800/60 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-dojo-accent p-4 text-sm font-mono mb-3"
        />
        {parseError && <p className="text-red-400 text-sm mb-3">{parseError}</p>}
        <button
          onClick={handleParse}
          className="px-5 py-2.5 rounded-xl bg-dojo-accent text-white font-semibold hover:bg-dojo-accent/90 transition"
        >
          Render Dashboard
        </button>
      </div>
    </div>
  );
}
