"use client";

import { Loader2 } from "lucide-react";

const steps = [
  "Cloning repository",
  "Asking Hermes to inspect architecture",
  "Forging reusable skills",
  "Building Dojo Map",
  "Preparing demo insight",
];

interface LoadingStepsProps {
  currentStep: number;
}

export default function LoadingSteps({ currentStep }: LoadingStepsProps) {
  return (
    <div className="max-w-xl mx-auto px-4 pb-20">
      <div className="glass rounded-2xl p-6 md:p-8">
        <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-dojo-glow" />
          Running Hermes Analysis
        </h3>
        <div className="space-y-4">
          {steps.map((step, idx) => {
            const active = idx === currentStep;
            const done = idx < currentStep;
            return (
              <div
                key={step}
                className={`flex items-center gap-3 transition-opacity ${
                  active ? "opacity-100" : done ? "opacity-60" : "opacity-30"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    done
                      ? "bg-green-500 text-white"
                      : active
                      ? "bg-dojo-accent text-white animate-pulse"
                      : "bg-dojo-700 text-gray-400"
                  }`}
                >
                  {done ? "✓" : idx + 1}
                </div>
                <span className="text-sm md:text-base text-gray-200">{step}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
