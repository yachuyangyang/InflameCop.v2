import React from "react";
import { InflameVerdict } from "../types";
import { Flame, Info, ArrowRight } from "lucide-react";

interface ActiveVerdictViewProps {
  verdict: InflameVerdict;
  additionalNotes: string;
  activeSkills: string[];
  onReset: () => void;
}

export const ActiveVerdictView: React.FC<ActiveVerdictViewProps> = ({
  verdict,
  additionalNotes,
  activeSkills,
  onReset,
}) => {
  const inflammationScore = 100 - (verdict?.anti_inflammatory_score ?? 50);

  const getStatusColor = (status: string | undefined) => {
    if (!status) return "text-zinc-400 border-zinc-800 bg-zinc-950/20";
    if (status === "Anti-inflammatory") return "text-emerald-400 border-emerald-500/30 bg-emerald-950/20";
    if (status === "Neutral") return "text-yellow-400 border-yellow-500/30 bg-yellow-950/20";
    return "text-red-400 border-red-500/30 bg-red-950/20";
  };

  const getScoreBg = (score: number) => {
    if (score <= 25) return "bg-emerald-500/10 border-emerald-500/30";
    if (score <= 55) return "bg-amber-500/10 border-amber-500/30";
    return "bg-rose-500/10 border-rose-500/30";
  };

  return (
    <div className="space-y-6">
      {/* Visual Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <div className="flex items-center flex-wrap gap-2">
            <span className="text-[10px] bg-zinc-950 text-zinc-400 px-2.5 py-0.5 rounded border border-zinc-850 font-sans">
              Identified food
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold border font-sans ${getStatusColor(verdict?.inflammation_status)}`}>
              {verdict?.inflammation_status === "Anti-inflammatory" ? "Cooling" : verdict?.inflammation_status === "Neutral" ? "Neutral" : "Inflammatory"}
            </span>
            {verdict?.is_fallback && (
              <span className="text-[10px] bg-amber-950/40 text-amber-400 border border-amber-900/40 px-2 py-0.5 rounded font-sans flex items-center gap-1 font-semibold animate-pulse" title="Using High-Fidelity Local Fallback Solver because the Gemini API is rate-limited on the free tier.">
                ⚠️ Local Engine
              </span>
            )}
            {verdict?.model_used && (
              <span className="text-[10px] bg-indigo-950/50 text-indigo-300 border border-indigo-900/50 px-2 py-0.5 rounded font-mono flex items-center gap-1 font-semibold" title="The specific AI model that analyzed this meal.">
                🤖 {verdict.model_used}
              </span>
            )}
          </div>
          <h3 className="text-xl font-bold font-sans text-white mt-1.5">
            {verdict?.food_name_en || "Analyzed Meal"}
          </h3>
        </div>

        {/* Detected Context plate indicator */}
        {!(verdict?.context_detected || "Home-Cooked").includes("Home") && (
          <div className="text-right text-xs font-sans">
            <span className="text-zinc-550 block">Cooking context</span>
            <span className="font-bold text-amber-400 transition-colors">
              🏪 Commercial oil suspected
            </span>
          </div>
        )}
      </div>

      {/* Primary Score Dial */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 flex flex-col items-center justify-center text-center p-4 rounded-xl bg-zinc-950/80 border border-zinc-850">
          <span className="text-[11px] font-sans text-zinc-450 font-semibold block mb-2">
            Inflammation Score
          </span>
          <div className={`relative h-24 w-24 flex items-center justify-center rounded-full border-4 border-zinc-900 ${getScoreBg(inflammationScore)}`}>
            <div className="text-center">
              <span className="text-3xl font-extrabold font-sans text-white">
                {inflammationScore}
              </span>
              <span className="text-zinc-550 text-xs block font-sans">/100</span>
            </div>
          </div>
          <span className="text-xs font-semibold text-zinc-300 mt-2.5 font-sans">
            {inflammationScore <= 25 ? "☘️ Low Inflammation Range" : inflammationScore <= 55 ? "⚡ Moderate Inflammation Warning" : "⛔ High Inflammation Alert"}
          </span>
        </div>

        {/* Officer Summary Callout */}
        <div className="md:col-span-7 space-y-3.5">
          <div className="bg-orange-500/5 hover:bg-orange-500/10 transition-colors border border-orange-500/20 rounded-lg p-4 relative">
            <h4 className="text-orange-400 font-sans text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1">
              🚨 Forensic Verdict Report
            </h4>
            <p className="text-xs text-zinc-200 leading-relaxed font-sans">
              {verdict?.police_verdict_en || "Verdict report not available in English."}
            </p>
          </div>
        </div>
      </div>

      {/* Identified key nutrients & micro factors */}
      <div className="space-y-3">
        <h4 className="text-xs font-sans text-zinc-400 uppercase tracking-wider border-b border-zinc-850 pb-1">
          Detected biomarkers & nutrients:
        </h4>
        <div className="grid grid-cols-1 gap-3.5">
          <div className="bg-zinc-950/40 border border-zinc-850/60 rounded-lg p-3 space-y-2">
            <span className="text-[10px] font-sans text-zinc-500 block uppercase">
              Key detected biomarkers
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(() => {
                const rawNutrients = verdict?.key_nutrients_detected_en;
                const nutrients = Array.isArray(rawNutrients) ? rawNutrients : [];
                return nutrients.map((item, i) => {
                  if (!item) return null;
                  const isPro = item.toLowerCase().includes("omega-6") || item.toLowerCase().includes("oxidized") || item.toLowerCase().includes("high") || item.toLowerCase().includes("sugar") || item.toLowerCase().includes("glycation") || item.toLowerCase().includes("peroxid") || item.toLowerCase().includes("trans fat") || item.toLowerCase().includes("fry") || item.toLowerCase().includes("industrial");
                  return (
                    <span
                      key={i}
                      className={`text-[11px] px-2.5 py-1 rounded font-sans flex items-center gap-1.5 ${
                        isPro
                          ? "bg-red-950/40 text-red-355 border border-red-900/40"
                          : "bg-emerald-950/40 text-emerald-300 border border-emerald-900/30"
                      }`}
                    >
                      <span className="text-[10px]">
                        {isPro ? "⚡" : "✓"}
                      </span>
                      {item}
                    </span>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamically routed Agent Skills section */}
      {activeSkills && activeSkills.length > 0 && (
        <div className="space-y-2 border-t border-zinc-850 mt-4 pt-4">
          <div className="flex items-center justify-between">
            <h5 className="text-[10px] font-sans text-zinc-500 uppercase tracking-widest font-bold">
              Active Gateway Routing (Agent Skills Standard)
            </h5>
            <span className="text-[9px] bg-indigo-950/40 text-indigo-400 border border-indigo-900/40 px-1.5 py-0.5 rounded font-mono">
              {activeSkills.length} SKILLS LOADED
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {activeSkills.map((skill, i) => (
              <span
                key={i}
                className="text-[10px] bg-zinc-950 hover:bg-zinc-900 text-zinc-350 border border-zinc-850 px-2 py-0.5 rounded font-mono transition-colors"
                title={`Dynamically loaded rules from skills/${skill}/SKILL.md`}
              >
                ⚙️ {skill}
              </span>
            ))}
          </div>
          <p className="text-[10px] text-zinc-500 font-sans italic">
            Coordinator routed selected skills dynamically at runtime (Progressive Disclosure) to protect token budgets and prevent context rot.
          </p>
        </div>
      )}

      {/* Safe Advice Badge footer */}
      <div className="bg-zinc-950 border border-zinc-850 p-3.5 rounded-lg text-xs leading-relaxed flex items-start gap-3">
        <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
        <p className="text-zinc-400 font-sans">
          <strong>Functional medicine note:</strong> Cooking temperature, food synergy, and oil choice govern gut mucosal health. Clean meals protect against skin aging and preserve cellular mitochondria. Refuse low-cost canola or soybean salad oils when eating out.
        </p>
      </div>

      {/* Action reset state */}
      <div className="border-t border-zinc-850 mt-5 pt-3.5 flex justify-end">
        <button
          onClick={onReset}
          className="text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 px-4 py-2 border border-zinc-805 rounded font-sans flex items-center gap-1.5 hover:text-white transition-all"
        >
          Clear plate and scan again <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
