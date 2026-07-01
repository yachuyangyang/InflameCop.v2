import React from "react";
import { Clock, Flame, X } from "lucide-react";

interface HistoryLedgerProps {
  history: any[];
  onClear: () => void;
  onSelect: (item: any) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

export const HistoryLedger: React.FC<HistoryLedgerProps> = ({
  history,
  onClear,
  onSelect,
  onDelete,
}) => {
  return (
    <div className="bg-zinc-900/60 border border-zinc-850 rounded-xl p-5 min-h-[450px] space-y-5">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
        <div>
          <h3 className="text-sm font-semibold tracking-wide text-white font-sans flex items-center gap-2">
            <Clock className="w-4 h-4 text-emerald-400" /> Local Scan Ledger
          </h3>
          <p className="text-xs text-zinc-400 font-sans mt-0.5">
            Your historical inflammation analysis logs stored locally in your browser. Click any record to reload its details.
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="text-xs text-rose-400 hover:text-rose-300 bg-rose-950/20 hover:bg-rose-950/35 py-1.5 px-3 rounded border border-rose-900/40 font-sans transition-colors cursor-pointer"
          >
            Clear Ledger
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 text-zinc-500 font-sans space-y-3">
          <Clock className="w-10 h-10 text-zinc-650 mx-auto" />
          <p className="text-xs font-semibold text-zinc-300">No scan history recorded yet</p>
          <p className="text-[11px] text-zinc-550 max-w-xs mx-auto">
            Upload a photo of your meal or use a pre-configured option to trigger your first "Fire Scan". Logs will automatically populate here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 max-h-[500px] overflow-y-auto pr-1">
          {history.map((item) => {
            const v = item.verdict;
            if (!v) return null;
            const inflammationScore = 100 - v.anti_inflammatory_score;

            return (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                className="p-3 bg-zinc-950/80 rounded-lg border border-zinc-850 hover:border-zinc-750 transition-all cursor-pointer flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={v.food_name_en || v.food_name_zh}
                      className="w-12 h-12 rounded object-cover border border-zinc-800 flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-600 flex-shrink-0">
                      <Flame className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-zinc-200 truncate group-hover:text-rose-400 transition-colors font-sans">
                      {v.food_name_en || v.food_name_zh}{" "}
                      {v.food_name_en && v.food_name_zh && (
                        <span className="text-zinc-550 font-normal font-sans text-[10px]">
                          ({v.food_name_zh})
                        </span>
                      )}
                    </h4>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                      {new Date(item.timestamp).toLocaleString("en-US")} |{" "}
                      {v.context_detected === "Home-Cooked" ? "🏠 Home-Cooked" : "🏪 Restaurant"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="text-right">
                    <span className="text-[10px] text-zinc-550 font-sans block">Inflame Score</span>
                    <span
                      className={`text-xs font-bold font-mono ${
                        inflammationScore >= 56
                          ? "text-rose-400"
                          : inflammationScore >= 21
                          ? "text-orange-400"
                          : "text-emerald-400"
                      }`}
                    >
                      {inflammationScore} / 100
                    </span>
                  </div>

                  <button
                    onClick={(e) => onDelete(item.id, e)}
                    className="p-1.5 rounded bg-zinc-900 border border-zinc-850 text-zinc-500 hover:text-rose-400 hover:border-rose-950 hover:bg-rose-950/20 transition-all cursor-pointer"
                    title="Delete record"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
