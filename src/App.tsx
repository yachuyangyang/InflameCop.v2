import React, { useState, useRef, useEffect } from "react";
import { 
  Camera, 
  Upload, 
  Flame, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  Info, 
  ArrowRight, 
  RefreshCw, 
  FileText, 
  CheckCircle,
  X,
  HelpCircle,
  Menu,
  Search,
  Home,
  Activity,
  Plus,
  Sparkles,
  Zap,
  Compass
} from "lucide-react";
import { InflameVerdict } from "./types";
import { ActiveVerdictView } from "./components/ActiveVerdictView";
import { HistoryLedger } from "./components/HistoryLedger";
import { MetricRadarChart } from "./components/MetricRadarChart";
import { PRESETS } from "./presets";

// Helper to bold text inside **...**
function parseBoldText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i} className="text-zinc-100 font-semibold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function parseVerdictText(text: string, riskLevel: string) {
  if (!text) return "";
  
  let highlightClass = "text-emerald-400 font-extrabold";
  if (riskLevel === 'High') {
    highlightClass = "text-rose-400 font-extrabold";
  } else if (riskLevel === 'Medium') {
    highlightClass = "text-orange-400 font-extrabold";
  }

  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <span key={i} className={highlightClass}>{part.slice(2, -2)}</span>;
    }
    return part;
  });
}

interface ParsedBlock {
  type: 'paragraph' | 'bullet' | 'heading1' | 'heading2' | 'heading3' | 'heading4' | 'section_header';
  text: string;
  sectionContext: 'trend' | 'triggers' | 'heroes' | 'biohacking' | null;
}

function MarkdownViewer({ text }: { text: string }) {
  if (!text) return null;
  
  const lines = text.split("\n");
  const blocks: ParsedBlock[] = [];
  let currentSec: 'trend' | 'triggers' | 'heroes' | 'biohacking' | null = null;

  const isSecHeaderLine = (line: string): { matches: boolean; title: string; section: 'trend' | 'triggers' | 'heroes' | 'biohacking' | null } => {
    const clean = line.trim().toLowerCase();
    
    // Core sections we support
    const sections = [
      {
        id: 'trend' as const,
        title: "📊 Trend Assessment",
        keywords: ["trend assessment", "trend trajectory"]
      },
      {
        id: 'triggers' as const,
        title: "🛑 Hidden Triggers",
        keywords: ["hidden triggers", "pro-inflammatory triggers"]
      },
      {
        id: 'heroes' as const,
        title: "🛡️ Anti-inflammatory Heroes",
        keywords: ["anti-inflammatory heroes", "inflammation neutralizers", "anti-inflammatory champions", "anti-inflammatory defenders"]
      },
      {
        id: 'biohacking' as const,
        title: "⚡ Biohacking Countermeasures",
        keywords: ["biohacking countermeasures", "biohacking actionable", "biohacking guide", "biohacking instructions"]
      }
    ];

    // Find if the line matches any section keyword
    const matchedSection = sections.find(s => s.keywords.some(k => clean.includes(k)));
    if (!matchedSection) return { matches: false, title: "", section: null };

    // Clean up typical prefixes using a robust regex that strips all non-alphabetic leading characters
    // E.g., "1. **📊 Trend Assessment" -> "trend assessment"
    const cleanTextNoPrefix = clean.replace(/^[^a-zA-Z]+/, "").trim();
    
    // Check if it's actually the start of a header block, not an ordinary sentence
    const startsWithKeyword = matchedSection.keywords.some(k => cleanTextNoPrefix.startsWith(k));
    
    return {
      matches: startsWithKeyword,
      title: matchedSection.title,
      section: matchedSection.id
    };
  };

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed === "") {
      blocks.push({ type: 'paragraph', text: '', sectionContext: currentSec });
      continue;
    }

    // Check if this line is a main section header
    const { matches, title, section } = isSecHeaderLine(trimmed);
    
    if (matches) {
      currentSec = section;
      blocks.push({
        type: 'section_header',
        text: title,
        sectionContext: currentSec
      });

      // Extract description text after any colon, if present on the same line
      // E.g. "1. **📊 Trend Assessment**: Critique of..."
      const searchColon = trimmed.includes("：") ? "：" : ":";
      const colonIndex = trimmed.indexOf(searchColon);
      if (colonIndex !== -1) {
        const remainingText = trimmed.substring(colonIndex + 1).trim();
        if (remainingText) {
          blocks.push({
            type: 'paragraph',
            text: remainingText,
            sectionContext: currentSec
          });
        }
      }
      continue;
    }

    if (trimmed.startsWith("####")) {
      blocks.push({ type: 'heading4', text: trimmed.replace("####", "").trim(), sectionContext: currentSec });
    } else if (trimmed.startsWith("###")) {
      blocks.push({ type: 'heading3', text: trimmed.replace("###", "").trim(), sectionContext: currentSec });
    } else if (trimmed.startsWith("##")) {
      blocks.push({ type: 'heading2', text: trimmed.replace("##", "").trim(), sectionContext: currentSec });
    } else if (trimmed.startsWith("#")) {
      blocks.push({ type: 'heading1', text: trimmed.replace("#", "").trim(), sectionContext: currentSec });
    } else if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
      blocks.push({ type: 'bullet', text: trimmed.substring(1).trim(), sectionContext: currentSec });
    } else {
      blocks.push({ type: 'paragraph', text: trimmed, sectionContext: currentSec });
    }
  }
  
  return (
    <div className="space-y-3.5 font-sans leading-relaxed text-zinc-300">
      {blocks.map((block, idx) => {
        if (block.text === "" && block.type === 'paragraph') {
          return <div key={idx} className="h-1.5" />;
        }

        switch (block.type) {
          case 'section_header': {
            let borderColor = "border-zinc-500";
            let textColor = "text-zinc-100";
            let bgColor = "bg-zinc-950/20";
            
            if (block.sectionContext === 'triggers') {
              borderColor = "border-rose-500/80";
              textColor = "text-rose-400";
              bgColor = "bg-rose-950/15";
            } else if (block.sectionContext === 'heroes') {
              borderColor = "border-emerald-500/80";
              textColor = "text-emerald-400";
              bgColor = "bg-emerald-950/15";
            } else if (block.sectionContext === 'biohacking') {
              borderColor = "border-orange-500/80";
              textColor = "text-orange-400";
              bgColor = "bg-orange-950/15";
            }

            return (
              <div key={idx} className={`mt-6 border-l-2 ${borderColor} pl-3 py-2 ${bgColor} rounded-r-lg border-y border-r border-zinc-850/50`}>
                <h4 className={`text-xs font-bold tracking-wider ${textColor} font-sans flex items-center gap-2`}>
                  {block.text}
                </h4>
              </div>
            );
          }
          case 'heading1':
            return (
              <h2 key={idx} className="text-base font-bold text-zinc-50 pt-4 border-b border-zinc-850 pb-1.5 flex items-center gap-1.5">
                {block.text}
              </h2>
            );
          case 'heading2':
            return (
              <h3 key={idx} className="text-sm font-bold text-zinc-100 pt-3 border-b border-zinc-850 pb-1 flex items-center gap-1.5">
                {block.text}
              </h3>
            );
          case 'heading3':
            return (
              <h4 key={idx} className="text-xs font-bold text-rose-400 pt-2 border-b border-zinc-850 pb-1 flex items-center gap-1.5">
                {block.text}
              </h4>
            );
          case 'heading4':
            return (
              <h5 key={idx} className="text-xs font-bold text-zinc-300 pt-1 flex items-center gap-1">
                {block.text}
              </h5>
            );
          case 'bullet': {
            let bulletColor = "text-zinc-500";
            if (block.sectionContext === 'triggers') bulletColor = "text-rose-500";
            else if (block.sectionContext === 'heroes') bulletColor = "text-emerald-500";
            else if (block.sectionContext === 'biohacking') bulletColor = "text-orange-400";
            else if (block.sectionContext === 'trend') bulletColor = "text-blue-400";

            return (
              <div key={idx} className="flex items-start gap-2.5 pl-2 text-xs leading-relaxed group">
                <span className={`${bulletColor} mt-1.5 text-[8px] flex-shrink-0 font-mono select-none`}>■</span>
                <span className="flex-1 font-sans text-zinc-350">{parseBoldText(block.text)}</span>
              </div>
            );
          }
          case 'paragraph':
          default: {
            const hasHeadingIndicator = block.text.match(/^(\d+\.\s+)/);
            let displayText = block.text;
            if (hasHeadingIndicator) {
              // Strip numbers from starting paragraphs to make them look cleaner since we already have headers
              displayText = block.text.replace(/^(\d+\.\s+)/, "");
            }
            // Strip starting `:` or leading formatting artifacts
            if (displayText.startsWith(":")) {
              displayText = displayText.substring(1).trim();
            }
            if (!displayText) return null;

            return (
              <p key={idx} className="text-xs text-zinc-350 leading-relaxed pl-1">
                {parseBoldText(displayText)}
              </p>
            );
          }
        }
      })}
    </div>
  );
}

export default function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [isHomeCooked, setIsHomeCooked] = useState<boolean>(false);
  const [restaurantTags, setRestaurantTags] = useState<string[]>([]);
  const [homeCookedTags, setHomeCookedTags] = useState<string[]>([]);
  const [biometricTags, setBiometricTags] = useState<string[]>([]);
  const [additionalNotes, setAdditionalNotes] = useState<string>("");

  const toggleRestaurantTag = (tag: string) => {
    setRestaurantTags(prev => {
      let next = [...prev];
      if (next.includes(tag)) {
        next = next.filter(t => t !== tag);
      } else {
        next.push(tag);
        // Mutually exclusive pairs
        if (tag === "Seed Oil") {
          next = next.filter(t => t !== "Seed Oil Free 🌿");
        } else if (tag === "Seed Oil Free 🌿") {
          next = next.filter(t => t !== "Seed Oil");
        }
      }
      return next;
    });
  };

  const toggleHomeCookedTag = (tag: string) => {
    setHomeCookedTags(prev => {
      let next = [...prev];
      if (next.includes(tag)) {
        next = next.filter(t => t !== tag);
      } else {
        next.push(tag);
        // Mutually exclusive pairs
        if (tag === "Clean Fats 🫒") {
          next = next.filter(t => t !== "Seed Oil ⚠️");
        } else if (tag === "Seed Oil ⚠️") {
          next = next.filter(t => t !== "Clean Fats 🫒");
        }
      }
      return next;
    });
  };

  const toggleBiometricTag = (tag: string) => {
    setBiometricTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      } else {
        return [...prev, tag];
      }
    });
  };
  const [loading, setLoading] = useState<boolean>(false);
  const [verdict, setVerdict] = useState<InflameVerdict | null>(null);
  const [activeSkills, setActiveSkills] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [liveUtcTime, setLiveUtcTime] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"home" | "verdict" | "knowledge" | "history" | "trend" | "ingredient">("home");
  const [showMoreMenu, setShowMoreMenu] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);

  // Home Gamification Dashboard States
  const [bodyShield, setBodyShield] = useState<number>(72);
  const [fireLoad, setFireLoad] = useState<number>(38);
  const [homePeriod, setHomePeriod] = useState<"today" | "3day">("3day");
  const [consumedToday, setConsumedToday] = useState<Array<{ name: string; score: number; count: number; icon: string }>>([
    { name: "Broccoli", score: 10, count: 1, icon: "🥦" },
    { name: "Green Tea", score: 10, count: 1, icon: "🍵" },
    { name: "Fried Chicken", score: -20, count: 1, icon: "🍗" },
    { name: "Bubble Tea", score: -21, count: 1, icon: "🧋" }
  ]);

  // MCP, History and Trend States
  const [history, setHistory] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any | null>(null);
  const [trendLoading, setTrendLoading] = useState<boolean>(false);
  const [trendError, setTrendError] = useState<string | null>(null);
  const [trendDays, setTrendDays] = useState<number>(7);
  const [cachedTrends, setCachedTrends] = useState<Record<string, any>>(() => {
    const stored = localStorage.getItem("inflamecop_cached_trends");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return {};
      }
    }
    return {};
  });

  // Automatically save cached trends to localStorage
  useEffect(() => {
    localStorage.setItem("inflamecop_cached_trends", JSON.stringify(cachedTrends));
  }, [cachedTrends]);

  // Synchronize trendData with cachedTrends instantly on range/history change
  useEffect(() => {
    const cacheKey = `${trendDays}_${history.length}_${history.map(item => item.id).join("-")}`;
    if (cachedTrends[cacheKey]) {
      setTrendData(cachedTrends[cacheKey]);
      setTrendError(null);
    } else {
      setTrendData(null);
    }
  }, [trendDays, history, cachedTrends]);

  // Helper to dynamically get food emoji
  const getFoodEmoji = (name: string): string => {
    const n = name.toLowerCase();
    if (n.includes("茶") || n.includes("tea")) return "🍵";
    if (n.includes("雞") || n.includes("chicken") || n.includes("fried")) return "🍗";
    if (n.includes("肉") || n.includes("beef") || n.includes("meat")) return "🥩";
    if (n.includes("魚") || n.includes("fish")) return "🐟";
    if (n.includes("菜") || n.includes("broccoli") || n.includes("veg")) return "🥦";
    if (n.includes("飯") || n.includes("rice")) return "🍚";
    if (n.includes("麵") || n.includes("noodle")) return "🍜";
    if (n.includes("蛋") || n.includes("egg")) return "🍳";
    if (n.includes("奶") || n.includes("milk") || n.includes("bubble")) return "🧋";
    if (n.includes("沙拉") || n.includes("salad")) return "🥗";
    if (n.includes("果") || n.includes("apple") || n.includes("berry") || n.includes("fruit")) return "🍎";
    if (n.includes("油") || n.includes("oil")) return "🫒";
    if (n.includes("薯") || n.includes("potato") || n.includes("fries")) return "🍟";
    return "🍽️";
  };

  // Local calculation helper for instant Trend data
  const getLocalTrendMetrics = (days: number) => {
    if (!Array.isArray(history) || history.length === 0) {
      return {
        avg_score: 50,
        risk_level: "Medium",
        top_anti_inflammatory_foods: [],
        top_pro_inflammatory_foods: [],
        isEmpty: true
      };
    }

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const filtered = history.filter(item => {
      if (!item.timestamp) return false;
      const itemDate = new Date(item.timestamp);
      return itemDate >= cutoffDate;
    });

    const activeItems = filtered; // NO fallback to complete history!

    let totalAntiScore = 0;
    let count = 0;
    const antiFoods: string[] = [];
    const proFoods: string[] = [];

    activeItems.forEach(item => {
      if (item?.verdict) {
        const v = item.verdict;
        if (typeof v.anti_inflammatory_score === "number") {
          totalAntiScore += v.anti_inflammatory_score;
          count++;
          
          const foodName = v.food_name_en || v.food_name_zh;
          if (foodName) {
            if (v.anti_inflammatory_score >= 60) {
              if (!antiFoods.includes(foodName)) antiFoods.push(foodName);
            } else if (v.anti_inflammatory_score <= 45) {
              if (!proFoods.includes(foodName)) proFoods.push(foodName);
            }
          }
        }
      }
    });

    const avg_score = count > 0 ? Math.round(totalAntiScore / count) : 100;
    const avg_inflammation = count > 0 ? (100 - avg_score) : 0;
    
    let risk_level = "Low";
    if (count > 0) {
      if (avg_inflammation >= 30 && avg_inflammation <= 55) risk_level = "Medium";
      else if (avg_inflammation > 55) risk_level = "High";
    } else {
      risk_level = "N/A";
    }

    return {
      avg_score,
      risk_level,
      top_anti_inflammatory_foods: antiFoods.slice(0, 5),
      top_pro_inflammatory_foods: proFoods.slice(0, 5),
      isEmpty: count === 0
    };
  };

  // Cute localized default witty verdict slang generator
  const getDefaultSlangVerdict = (riskLevel: string, avgInflammation: number) => {
    if (riskLevel === "High") {
      return `Oh my god bestie, your cells are low-key **screaming for help**! 😭 Your average inflammation is **${avgInflammation}/100**, which is giving major red flag energy. We need a serious seed-oil intervention, like, yesterday. Let's rescue your gut barrier!`;
    } else if (riskLevel === "Medium") {
      return `Not bad bestie, but we are definitely living on the **edge of inflammation**! 💀 With an average score of **${avgInflammation}/100**, it's giving balanced but slightly chaotic energy. Let's swap those sneaky triggers and stay locked in!`;
    } else {
      return `Slay! You are literally a **mitochondrial goddess** right now! 👑 With an average inflammation score of **${avgInflammation}/100**, this is pure main-character energy, keep shining!`;
    }
  };

  // Helper to pre-populate 3 months of interesting historical data for trends demo
  const getSeedHistory = () => {
    const now = new Date();
    
    const createItem = (
      daysAgo: number, 
      nameEn: string, 
      isHome: boolean, 
      score: number, 
      keyNutrientsEn: string[], 
      verdictEn: string, 
      insights: any[], 
      img: string
    ) => {
      const d = new Date(now);
      d.setDate(d.getDate() - daysAgo);
      const status = score >= 60 ? "Anti-inflammatory" : score >= 45 ? "Neutral" : "Pro-inflammatory";
      return {
        id: `seed_${daysAgo}_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        timestamp: d.toISOString(),
        image: img,
        isHomeCooked: isHome,
        additionalNotes: isHome ? "[🏠 Home Cooked with Good Oils]" : "Late night craving / restaurant dine-in.",
        selectedTags: isHome ? ["Low-Temp cooked", "Cold-pressed EVOO"] : ["Refined starches", "Industrial seed oils"],
        biometricTags: ["Slightly fatigued", "Normal glycemic status"],
        verdict: {
          is_food: true,
          food_name_en: nameEn,
          food_name_zh: "",
          context_detected: isHome ? "Home-Cooked" : "Out-of-Home/Restaurant",
          inflammation_status: status,
          anti_inflammatory_score: score,
          key_nutrients_detected_en: keyNutrientsEn,
          key_nutrients_detected_zh: [],
          police_verdict_en: verdictEn,
          police_verdict_zh: "",
          forensic_insights: insights
        },
        active_skills: ["skill-02-cook-classifier", "skill-06-seed-oil-analyst", "skill-07-gut-mucosal-shield"]
      };
    };

    return [
      // Healthy May (75-85 days ago)
      createItem(
        82,
        "Okra, Natto & Egg Anti-Inflame Bowl",
        true,
        88,
        ["Okra Mucin", "Nattokinase", "Lecithin", "Dietary Fiber"],
        "Pure excellence, bestie! Your gut lining is living its absolute best life. This is what we call a flawless victory!",
        [
          { title: "Gut Mucosal Shielding", description: "Mucilage from okra provides highly soothing, soluble prebiotic matrix shielding your gut epithelial lining." },
          { title: "Microbiome Diversification", description: "Nattokinase and fermented factors actively support probiotic strain colonization." }
        ],
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
      ),
      createItem(
        78,
        "Grilled Salmon with Veggies & Olive Oil",
        true,
        92,
        ["Omega-3 Fatty Acids", "Oleic Acid", "Polyphenols", "Sulforaphane"],
        "Slay! You are literally a mitochondrial goddess right now! Absolute main-character energy, keep shining!",
        [
          { title: "Membrane Fluidity Optimization", description: "Marine Omega-3 fatty acids integrate directly into cellular lipid bilayers, lowering systemic oxidability." },
          { title: "Phase II Detoxification", description: "Sulforaphane from the broccoli actively upregulates your endogenous glutathione pathway." }
        ],
        "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80"
      ),
      createItem(
        65,
        "Fresh Salad with Corn, Tomato & Nuts",
        true,
        82,
        ["Lycopene", "Vitamin E", "Phytonutrients", "Fiber Matrix"],
        "Excellent choice! Heavy phytonutrient profile neutralizing oxidation pathways.",
        [
          { title: "Lycopene Cell Protection", description: "Lycopene offers targeted protection against LDL oxidation, defending vascular health." },
          { title: "Insoluble Fiber Scaffold", description: "A healthy fiber scaffolding slows glucose entry, ensuring stable insulin response." }
        ],
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80"
      ),

      // Wild Junk-food June (35-45 days ago)
      createItem(
        45,
        "Night Market Fried Chicken & Fries",
        false,
        18,
        ["Oxidized Seed Oils", "Advanced Glycation End-products", "Trans Fats"],
        "Oh my god bestie, your cells are low-key screaming for help! We need a serious seed-oil intervention, like, yesterday.",
        [
          { title: "Lipid Peroxidation Alert", description: "Deep-fried industrial seed oils degrade into highly toxic acrolein and lipid aldehydes, damaging membrane stability." },
          { title: "Advanced Glycation Load", description: "Crispy skin represents high AGE concentration, causing vascular cross-linking and biological aging acceleration." }
        ],
        "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80"
      ),
      createItem(
        38,
        "Fried Fish Burger",
        false,
        25,
        ["Trans Fats", "Oxidized Soy Oil", "Refined Wheat Flour", "High-Fructose Corn Syrup"],
        "This is giving major red flag energy bestie, we gotta save your mitochondrial barrier before it sends a full-on distress flare.",
        [
          { title: "Vascular Endothelial Stress", description: "Refined carbs coupled with rancid deep-fry fats generate acute oxidative stress inside vascular walls." },
          { title: "Gut Mucosal Permeability", description: "Gluten and low-quality oils can temporarily trigger localized gut inflammation in sensitive systems." }
        ],
        "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80"
      ),
      createItem(
        28,
        "Kabayaki Eel Rice (Unadon)",
        false,
        45,
        ["Caramelized Glaze", "High-Glycemic Rice", "Heat-Degraded Omega-3"],
        "It's giving 'balanced but slightly chaotic' energy. We're keeping it together, but let's level up those clean fats!",
        [
          { title: "Glycated Matrix Load", description: "Slow-baked sticky sweet sauce promotes advanced glycation in proteins." },
          { title: "Insulin Acceleration", description: "A high simple starch ratio triggers a quick insulin surge, prompting post-meal oxidation." }
        ],
        "https://images.unsplash.com/photo-1582450871972-ab5ca641643d?auto=format&fit=crop&w=600&q=80"
      ),

      // Moderate/Healing late June (8-15 days ago)
      createItem(
        12,
        "Night Market Fried Chicken & Fries",
        false,
        20,
        ["Oxidized Seed Oils", "Advanced Glycation End-products", "Trans Fats"],
        "Your cells are screaming for help under this oil storm! Drink plenty of water and load up on fresh berries to counteract.",
        [
          { title: "Industrial Omega-6 Infiltration", description: "Frequent consumption of street stall seed oils completely skew your cellular Omega-6 to Omega-3 ratio, driving low-grade chronic inflammation." }
        ],
        "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=600&q=80"
      ),
      createItem(
        8,
        "Grilled Whole Fish with Potatoes & Tomatoes",
        false,
        72,
        ["Astaxanthin", "Selenium", "Olive Oleic Acid", "Potassium Matrix"],
        "Not bad bestie, but we are definitely living on the edge of inflammation! Let's swap those sneaky triggers and stay locked in.",
        [
          { title: "Oxidative Balance Control", description: "Selenium and marine fatty acids offer powerful support for thyroid function and mitochondrial clearance." }
        ],
        "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=600&q=80"
      ),

      // Perfect Slay early July (1-3 days ago)
      createItem(
        3,
        "Okra, Natto & Egg Anti-Inflame Bowl",
        true,
        88,
        ["Okra Mucin", "Nattokinase", "Lecithin", "Dietary Fiber"],
        "Pure excellence, bestie! Your gut lining is living its absolute best life. This is what we call a flawless victory!",
        [
          { title: "Gut Mucosal Shielding", description: "Mucilage from okra provides highly soothing, soluble prebiotic matrix shielding your gut epithelial lining." }
        ],
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
      ),
      createItem(
        1,
        "Grilled Salmon with Veggies & Olive Oil",
        true,
        92,
        ["Omega-3 Fatty Acids", "Oleic Acid", "Polyphenols", "Sulforaphane"],
        "Slay! You are literally a mitochondrial goddess right now! Absolute main-character energy, keep shining!",
        [
          { title: "Membrane Fluidity Optimization", description: "Marine Omega-3 fatty acids integrate directly into cellular lipid bilayers, lowering systemic oxidability." }
        ],
        "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80"
      )
    ];
  };

  const loadDemoHistory = () => {
    const seeded = getSeedHistory();
    setHistory(seeded);
    localStorage.setItem("inflamecop_history", JSON.stringify(seeded));
    setCachedTrends({}); // Invalidate trends cache
  };

  const [ingredientSearchText, setIngredientSearchText] = useState<string>("");
  const [ingredientResult, setIngredientResult] = useState<any | null>(null);
  const [ingredientLoading, setIngredientLoading] = useState<boolean>(false);
  const [ingredientError, setIngredientError] = useState<string | null>(null);

  // Load history from localStorage on startup
  useEffect(() => {
    const storedHistory = localStorage.getItem("inflamecop_history");
    if (storedHistory !== null) {
      try {
        const parsed = JSON.parse(storedHistory);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHistory(parsed);
        } else {
          // Empty or invalid - auto seed for rich demo data!
          loadDemoHistory();
        }
      } catch (e) {
        console.error("Failed to load history", e);
        loadDemoHistory();
      }
    } else {
      // First run: seed with beautiful 3-month timeline data!
      loadDemoHistory();
    }
  }, []);

  // Dynamically calculate bodyShield and fireLoad based on history ledger scans
  useEffect(() => {
    if (!Array.isArray(history) || history.length === 0) {
      // Fallback to default gamified baseline when there's no scan history
      if (homePeriod === "today") {
        setBodyShield(85);
        setFireLoad(15);
      } else {
        setBodyShield(72);
        setFireLoad(28);
      }
      return;
    }

    // Filter history based on selected time period
    const now = new Date();
    const filteredHistory = history.filter(item => {
      if (!item.timestamp) return true;
      const itemDate = new Date(item.timestamp);
      const diffTime = Math.abs(now.getTime() - itemDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (homePeriod === "today") {
        return diffDays <= 1;
      } else {
        return diffDays <= 3;
      }
    });

    const activeItems = filteredHistory.length > 0 ? filteredHistory : history;

    // Calculate average score
    let totalScore = 0;
    let count = 0;
    
    activeItems.forEach(item => {
      if (item?.verdict && typeof item.verdict.anti_inflammatory_score === "number") {
        totalScore += item.verdict.anti_inflammatory_score;
        count++;
      }
    });

    if (count > 0) {
      const avgScore = Math.round(totalScore / count);
      setBodyShield(avgScore);
      setFireLoad(100 - avgScore);
    } else {
      if (homePeriod === "today") {
        setBodyShield(85);
        setFireLoad(15);
      } else {
        setBodyShield(72);
        setFireLoad(28);
      }
    }
  }, [history, homePeriod]);

  const clearHistory = () => {
    setHistory([]);
    localStorage.setItem("inflamecop_history", "[]");
    setCachedTrends({}); // Clear cache on clear history
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => {
      const current = Array.isArray(prev) ? prev : [];
      const updated = current.filter(item => item && item.id !== id);
      localStorage.setItem("inflamecop_history", JSON.stringify(updated));
      return updated;
    });
    setCachedTrends({}); // Invalidate cache on item deletion
  };

  const runTrendAgent = async (daysToQuery?: number) => {
    const qDays = daysToQuery !== undefined ? daysToQuery : trendDays;
    
    // Create a robust cache key based on query days, history length, and IDs
    const cacheKey = `${qDays}_${history.length}_${history.map(item => item.id).join("-")}`;
    if (cachedTrends[cacheKey]) {
      setTrendData(cachedTrends[cacheKey]);
      setTrendLoading(false);
      return;
    }

    setTrendLoading(true);
    setTrendError(null);
    setTrendData(null);
    try {
      // 1. Perform filtering entirely on the client-side to eliminate a sequential API roundtrip
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - qDays);
      const filteredHistory = history.filter(item => {
        if (!item.timestamp) return false;
        const itemDate = new Date(item.timestamp);
        return itemDate >= cutoffDate;
      });

      // 2. Feed the filtered history directly into the MCP analyze_trend tool (Trend Agent)
      const trendRes = await fetch("/api/mcp/analyze_trend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: filteredHistory,
        }),
      });
      const trendResult = await trendRes.json();
      if (!trendRes.ok || !trendResult.success) {
        throw new Error(trendResult.error || "MCP analyze_trend failed.");
      }

      setTrendData(trendResult);
      // Store in cache
      setCachedTrends(prev => ({
        ...prev,
        [cacheKey]: trendResult
      }));
    } catch (err: any) {
      console.error("Trend Agent error:", err);
      setTrendError(err.message || "Trend Agent encountered an error executing MCP tools.");
    } finally {
      setTrendLoading(false);
    }
  };

  // Local cache synchronizes automatically. No automated background API triggers to save quota.

  const inspectIngredient = async (ingredientName?: string) => {
    const queryName = ingredientName || ingredientSearchText;
    if (!queryName || !queryName.trim()) return;
    
    setIngredientLoading(true);
    setIngredientError(null);
    setIngredientResult(null);
    try {
      const res = await fetch("/api/mcp/ingredient_inflammation_db", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: queryName,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "MCP ingredient_inflammation_db query failed.");
      }
      setIngredientResult(data);
    } catch (err: any) {
      console.error("Ingredient lookup error:", err);
      setIngredientError(err.message || "Failed to query ingredient database.");
    } finally {
      setIngredientLoading(false);
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [useCamera, setUseCamera] = useState<boolean>(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // Update real-time clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setLiveUtcTime(now.getUTCFullYear() + '-' + 
        String(now.getUTCMonth()+1).padStart(2, '0') + '-' + 
        String(now.getUTCDate()).padStart(2, '0') + ' ' + 
        String(now.getUTCHours()).padStart(2, '0') + ':' + 
        String(now.getUTCMinutes()).padStart(2, '0') + ':' + 
        String(now.getUTCSeconds()).padStart(2, '0') + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  // Handle Drag Over
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle Drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("image/")) {
        processFile(file);
      } else {
        setError("Please drop a valid image file.");
      }
    }
  };

  const processFile = (file: File) => {
    setImageFile(file);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Handle File Input Select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Handle Preset Meal Selection
  const selectPreset = (preset: typeof PRESETS[0]) => {
    setError(null);
    setVerdict(null);
    setPreviewUrl(preset.imageUrl || `data:image/svg+xml;base64,${preset.base64}`);
    setIsHomeCooked(preset.isHomeCooked);
    setAdditionalNotes(preset.notes);
    if (preset.isHomeCooked) {
      setHomeCookedTags(["Clean Fats 🫒", "Polyphenol Rich 🌿"]);
      setRestaurantTags([]);
    } else {
      setRestaurantTags(["Deep Fried 🍳", "Seed Oil ⚠️"]);
      setHomeCookedTags([]);
    }
  };

  // Start Camera Capture stream
  const startCamera = async () => {
    setError(null);
    try {
      setUseCamera(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Camera access failed", err);
      setError("Camera access was dismissed or blocked. If you are viewing this app within an iframe, security policies may prevent camera access. For the best experience, click 'Open in new tab' to grant camera access, or simply drag-and-drop a photo / select an interactive meal preset above!");
      setUseCamera(false);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setUseCamera(false);
  };

  // Capture Snapshot from Camera
  const captureSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext("2d");
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setPreviewUrl(dataUrl);
        setImageFile(null); // captured
        setError(null);
        stopCamera();
      }
    }
  };

  // Send request to server for Gemini evaluation
  const runAnalysis = async () => {
    if (!previewUrl) {
      setError("Please upload an image, use the camera, or select a meal preset first.");
      return;
    }

    setLoading(true);
    setError(null);
    setVerdict(null);

    try {
      let base64Data = "";
      let mimeType = "image/jpeg";

      if (previewUrl.startsWith("http://") || previewUrl.startsWith("https://")) {
        // It's a remote URL (likely a preset). Look up the preset to get its base64 SVG representation.
        const matchingPreset = PRESETS.find(p => p.imageUrl === previewUrl);
        if (matchingPreset) {
          base64Data = matchingPreset.base64;
          mimeType = "image/svg+xml";
        } else {
          throw new Error("External image URL cannot be analyzed directly.");
        }
      } else {
        // Split header from base64 content
        const commaIndex = previewUrl.indexOf(",");
        if (commaIndex === -1) {
          throw new Error("Invalid image source format.");
        }
        
        const mimeTypeMatch = previewUrl.match(/^data:([^;]+);/);
        if (mimeTypeMatch && mimeTypeMatch[1]) {
          mimeType = mimeTypeMatch[1];
        }
        
        base64Data = previewUrl.substring(commaIndex + 1);
      }

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: base64Data,
          mimeType: mimeType,
          isHomeCooked: isHomeCooked,
          context: isHomeCooked ? "Home-Cooked" : "Out-of-Home/Restaurant",
          additionalNotes: additionalNotes,
          selectedTags: isHomeCooked ? homeCookedTags : restaurantTags,
          biometricTags: biometricTags,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "The analysis server encountered an issue evaluating your meal.");
      }

      setVerdict(data.verdict);
      setActiveSkills(data.active_skills || []);
      setActiveTab("verdict");

      // Save to localStorage scan ledger
      const newHistoryItem = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        image: previewUrl,
        isHomeCooked: isHomeCooked,
        additionalNotes: additionalNotes,
        selectedTags: isHomeCooked ? homeCookedTags : restaurantTags,
        biometricTags: biometricTags,
        verdict: data.verdict,
        active_skills: data.active_skills || []
      };

      setHistory(prev => {
        const current = Array.isArray(prev) ? prev : [];
        const updated = [newHistoryItem, ...current];
        localStorage.setItem("inflamecop_history", JSON.stringify(updated));
        return updated;
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to contact InflameCop core scanning service.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string | undefined) => {
    if (!status) return "text-zinc-400";
    if (status === "Anti-inflammatory") return "text-emerald-400 border-emerald-500/30 bg-emerald-950/20";
    if (status === "Neutral") return "text-yellow-400 border-yellow-500/30 bg-yellow-950/20";
    return "text-red-400 border-red-500/30 bg-red-950/20";
  };

  const getScoreColor = (score: number) => {
    if (score <= 25) return "from-emerald-400 to-teal-500";
    if (score <= 55) return "from-amber-400 to-orange-500";
    return "from-rose-500 to-red-600";
  };

  const getScoreBg = (score: number) => {
    if (score <= 25) return "bg-emerald-500/10 border-emerald-500/30";
    if (score <= 55) return "bg-amber-500/10 border-amber-500/30";
    return "bg-rose-500/10 border-rose-500/30";
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-rose-500 selection:text-white flex flex-col relative overflow-x-hidden">
      
      {/* Slide-out Navigation Drawer (Instagram Style) */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-300 ${
          showMoreMenu ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {/* Semi-transparent Backdrop Overlay */}
        <div 
          onClick={() => setShowMoreMenu(false)}
          className={`absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity duration-300 ${
            showMoreMenu ? "opacity-100" : "opacity-0"
          }`}
        />
        
        {/* Drawer Panel content */}
        <div 
          className={`absolute inset-y-0 left-0 w-72 sm:w-80 bg-zinc-950 border-r border-zinc-900 shadow-2xl p-6 flex flex-col justify-between transition-transform duration-300 ease-out ${
            showMoreMenu ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Header area with close button & Logo */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5.5 h-5.5 text-orange-500 animate-pulse flex-shrink-0" />
                <span className="text-lg font-bold tracking-tight text-white font-sans">
                  InflameCop
                </span>
              </div>
              <button 
                onClick={() => setShowMoreMenu(false)}
                className="p-1.5 rounded-lg bg-zinc-900/50 hover:bg-zinc-900 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="h-px bg-zinc-900" />
            
            {/* List of features */}
            <div className="space-y-2">
              <button
                id="menu-item-home"
                onClick={() => {
                  setActiveTab("home");
                  setShowMoreMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-sans font-semibold transition-all cursor-pointer text-left ${
                  activeTab === "home"
                    ? "bg-zinc-900 text-white border border-zinc-800"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent"
                }`}
              >
                <Home className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Home</span>
              </button>

              <button
                id="menu-item-verdict"
                onClick={() => {
                  setActiveTab("verdict");
                  setShowMoreMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-sans font-semibold transition-all cursor-pointer text-left ${
                  activeTab === "verdict"
                    ? "bg-zinc-900 text-white border border-zinc-800"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent"
                }`}
              >
                <Camera className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>Meal Checker</span>
              </button>

              <button
                id="menu-item-history"
                onClick={() => {
                  setActiveTab("history");
                  setShowMoreMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-sans font-semibold transition-all cursor-pointer text-left ${
                  activeTab === "history"
                    ? "bg-zinc-900 text-white border border-zinc-800"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent"
                }`}
              >
                <Clock className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>History Ledger</span>
              </button>

              <button
                id="menu-item-trends"
                onClick={() => {
                  setActiveTab("trend");
                  setShowMoreMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-sans font-semibold transition-all cursor-pointer text-left ${
                  activeTab === "trend"
                    ? "bg-zinc-900 text-white border border-zinc-800"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent"
                }`}
              >
                <Flame className="w-4 h-4 text-orange-400 animate-pulse flex-shrink-0" />
                <span>Trends</span>
              </button>

              <button
                id="menu-item-search"
                onClick={() => {
                  setActiveTab("ingredient");
                  setShowMoreMenu(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-sans font-semibold transition-all cursor-pointer text-left ${
                  activeTab === "ingredient"
                    ? "bg-zinc-900 text-white border border-zinc-800"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900/60 border border-transparent"
                }`}
              >
                <Search className="w-4 h-4 text-sky-400 flex-shrink-0" />
                <span>Ingredient Search</span>
              </button>
            </div>
          </div>
          
          {/* Footer of the Drawer */}
          <div className="space-y-4">
            <div className="h-px bg-zinc-900" />
            <div className="flex flex-col gap-1">
              <span className="text-[10px] tracking-wide text-zinc-500 font-mono">
                SYSTEM TIME (UTC): {liveUtcTime || "00:00:00"}
              </span>
              <span className="text-[10px] text-zinc-500 font-sans">
                Anti-aging food audit agent
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Header & Guard line */}
      <header className="border-b border-zinc-850 bg-zinc-950/90 backdrop-blur-md sticky top-0 z-40 px-4 py-4.5 transition-all text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center justify-center gap-1.5 relative">
          
          {/* More Menu Trigger (Absolute Top-Left of Header) */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 flex items-center">
            <div className="relative">
              <button
                id="more-menu-trigger"
                onClick={() => setShowMoreMenu(prev => !prev)}
                className="p-2.5 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition-all duration-200 cursor-pointer flex items-center justify-center"
                title="More options"
              >
                <Menu className="w-5.5 h-5.5 transition-transform active:scale-95" />
              </button>
            </div>
          </div>

          {/* Centered Identity branding */}
          <div className="flex flex-col items-center gap-1.5 justify-center">
            <div className="flex items-center gap-2">
              <Flame className="w-5.5 h-5.5 text-orange-500 animate-pulse flex-shrink-0" />
              <h1 className="text-xl font-bold tracking-tight text-white font-sans">
                InflameCop
              </h1>
            </div>
            <p className="text-xs text-zinc-400 font-sans">
              Anti-aging food audit agent
            </p>
          </div>

          {/* Right side UTC Clock styled beautifully */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 hidden md:flex items-center gap-2">
            <span className="text-[10px] tracking-wide px-2.5 py-1 rounded bg-zinc-900 text-zinc-400 border border-zinc-800/80 font-mono">
              UTC: {liveUtcTime || "00:00:00"}
            </span>
          </div>

        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full p-4 lg:p-6">
        {["home", "history", "trend", "ingredient"].includes(activeTab) ? (
          <div className="max-w-4xl mx-auto w-full space-y-6">
            
            {activeTab === "home" && (
              <div className="space-y-6 animate-fade-in">
                {/* Main Gamified Panel */}
                <div className="bg-zinc-900/40 rounded-2xl p-5 md:p-8 border border-zinc-900/60 shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden">
                  
                  {/* Subtle Background Glows */}
                  <div className="absolute -top-16 -left-16 w-48 h-48 bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none" />
                  <div className="absolute -top-16 -right-16 w-48 h-48 bg-orange-500/5 rounded-full blur-[80px] pointer-events-none" />

                  {/* Period Selector (Today / 3 Day Balance) */}
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-mono tracking-wider uppercase text-zinc-400 font-bold">
                        Bio-Defense Monitor
                      </span>
                    </div>
                    
                    <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-900">
                      <button
                        onClick={() => {
                          setHomePeriod("today");
                        }}
                        className={`px-3 py-1.5 text-xs font-black tracking-wide font-sans rounded-md transition-all cursor-pointer ${
                          homePeriod === "today"
                            ? "bg-zinc-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                            : "text-zinc-500 hover:text-zinc-350"
                        }`}
                      >
                        Today
                      </button>
                      <button
                        onClick={() => {
                          setHomePeriod("3day");
                        }}
                        className={`px-3 py-1.5 text-xs font-black tracking-wide font-sans rounded-md transition-all cursor-pointer ${
                          homePeriod === "3day"
                            ? "bg-zinc-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                            : "text-zinc-500 hover:text-zinc-350"
                        }`}
                      >
                        3 Day Balance
                      </button>
                    </div>
                  </div>

                  {/* Central Bio-Defense & Duel Grid */}
                  <div className="my-6 flex flex-col items-center justify-center relative space-y-6">
                    
                    {/* Inflammation Balance (Centered, Prominent at the top) */}
                    <div className="text-center space-y-1">
                      <div className="text-[10px] tracking-widest uppercase font-mono text-zinc-500 font-bold">
                        Inflammation Balance
                      </div>
                      
                      <div className="flex items-center justify-center gap-2">
                        <span className={`text-4xl md:text-5xl font-extrabold tracking-tight font-sans ${(bodyShield - fireLoad) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                          {(bodyShield - fireLoad) >= 0 ? `+${bodyShield - fireLoad}` : bodyShield - fireLoad}
                        </span>
                      </div>

                      <div className="flex justify-center">
                        <span className={`text-[9px] uppercase tracking-widest font-sans font-black px-3 py-1 rounded bg-zinc-950 border ${
                          (bodyShield - fireLoad) >= 40
                            ? "text-emerald-400 border-emerald-500/20"
                            : (bodyShield - fireLoad) >= 10
                            ? "text-teal-400 border-teal-500/20"
                            : "text-rose-400 border-rose-500/20"
                        }`}>
                          {(bodyShield - fireLoad) >= 40
                            ? "EXCELLENT SHIELD"
                            : (bodyShield - fireLoad) >= 10
                            ? "GOOD BALANCE"
                            : "INFLAMED STATE ⚠️"}
                        </span>
                      </div>
                    </div>

                    {/* Responsive Segmented Duel Bar */}
                    {(() => {
                      const totalScore = bodyShield + fireLoad;
                      const shieldPercent = totalScore > 0 ? (bodyShield / totalScore) * 100 : 50;
                      
                      const segments = Array.from({ length: 12 }).map((_, idx) => {
                        const segmentPercentage = (idx + 0.5) / 12 * 100;
                        return segmentPercentage <= shieldPercent;
                      });
                      
                      const greenCount = segments.filter(x => x).length;
                      const orangeCount = 12 - greenCount;
                      
                      let currentGreenIdx = 0;
                      let currentOrangeIdx = 0;

                      const getGreenColor = (i: number, total: number) => {
                        if (total <= 1) return "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]";
                        const ratio = i / (total - 1);
                        if (ratio < 0.25) return "bg-emerald-300 shadow-[0_0_6px_rgba(110,231,183,0.3)]";
                        if (ratio < 0.5) return "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]";
                        if (ratio < 0.75) return "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]";
                        return "bg-emerald-600 shadow-[0_0_12px_rgba(5,150,105,0.4)]";
                      };

                      const getOrangeColor = (j: number, total: number) => {
                        if (total <= 1) return "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]";
                        const ratio = j / (total - 1);
                        if (ratio < 0.25) return "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.3)]";
                        if (ratio < 0.5) return "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.4)]";
                        if (ratio < 0.75) return "bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.4)]";
                        return "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.5)]";
                      };

                      return (
                        <div className="w-full flex flex-row items-center justify-between gap-4 max-w-xl py-6 md:py-8">
                          
                          {/* Left Side: Body Shield Info stacked */}
                          <div className="flex flex-col items-center justify-center text-center shrink-0 min-w-[56px] sm:min-w-[64px] group">
                            <div className="p-1.5 rounded-full bg-emerald-500/10 mb-1 border border-emerald-500/20 group-hover:scale-110 transition-transform">
                              <ShieldCheck className="w-5 h-5 text-emerald-400" />
                            </div>
                            <span className="text-xs sm:text-sm font-black text-white font-mono leading-none">
                              {bodyShield}%
                            </span>
                            <span className="text-[8px] font-mono font-bold tracking-widest uppercase text-zinc-500 leading-none mt-1">
                              SHIELD
                            </span>
                          </div>

                          {/* Merged Segmented Bar with progressive gradient */}
                          <div className="flex gap-1 sm:gap-1.5 flex-1 justify-center items-center py-2">
                            {segments.map((isShield, idx) => {
                              let bgClass = "";
                              if (isShield) {
                                bgClass = getGreenColor(currentGreenIdx, greenCount);
                                currentGreenIdx++;
                              } else {
                                bgClass = getOrangeColor(currentOrangeIdx, orangeCount);
                                currentOrangeIdx++;
                              }
                              return (
                                <div
                                  key={idx}
                                  className={`h-5 flex-1 rounded-sm transition-all duration-500 ${bgClass}`}
                                />
                              );
                            })}
                          </div>

                          {/* Right Side: Fire Load Info stacked */}
                          <div className="flex flex-col items-center justify-center text-center shrink-0 min-w-[56px] sm:min-w-[64px] group">
                            <div className="p-1.5 rounded-full bg-orange-500/10 mb-1 border border-orange-500/20 group-hover:scale-110 transition-transform">
                              <Flame className="w-5 h-5 text-orange-400 animate-pulse" />
                            </div>
                            <span className="text-xs sm:text-sm font-black text-white font-mono leading-none">
                              {fireLoad}%
                            </span>
                            <span className="text-[8px] font-mono font-bold tracking-widest uppercase text-zinc-500 leading-none mt-1">
                              FIRE
                            </span>
                          </div>

                        </div>
                      );
                    })()}

                  </div>

                  {/* 3 Secondary Stats Cards with Circular percentage charts */}
                  <div className="grid grid-cols-3 gap-4 md:gap-8 mt-8 pt-6 border-t border-zinc-900/40">
                    
                    {/* Recovery Capacity */}
                    <div className="flex flex-col items-center text-center space-y-2">
                      <span className="text-[10px] uppercase tracking-widest font-mono text-zinc-400 font-bold">
                        Recovery
                      </span>
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="24"
                            className="stroke-zinc-800 fill-none"
                            strokeWidth="3.5"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="24"
                            className="fill-none transition-all duration-1000 ease-out"
                            stroke="#10b981"
                            strokeWidth="3.5"
                            strokeDasharray={2 * Math.PI * 24}
                            strokeDashoffset={(2 * Math.PI * 24) * (1 - Math.min(100, Math.round(bodyShield * 0.9 + 10)) / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-white font-mono">
                            {Math.min(100, Math.round(bodyShield * 0.9 + 10))}%
                          </span>
                        </div>
                      </div>
                      <div className="text-[10px] text-emerald-400 font-sans font-semibold">
                        {bodyShield >= 60 ? "Good" : "Sub-optimal"}
                      </div>
                    </div>

                    {/* Gut Barrier */}
                    <div className="flex flex-col items-center text-center space-y-2">
                      <span className="text-[10px] uppercase tracking-widest font-mono text-zinc-400 font-bold">
                        Gut Barrier
                      </span>
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="24"
                            className="stroke-zinc-800 fill-none"
                            strokeWidth="3.5"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="24"
                            className="fill-none transition-all duration-1000 ease-out"
                            stroke="#0ea5e9"
                            strokeWidth="3.5"
                            strokeDasharray={2 * Math.PI * 24}
                            strokeDashoffset={(2 * Math.PI * 24) * (1 - Math.min(100, Math.round(bodyShield * 1.02)) / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-white font-mono">
                            {Math.min(100, Math.round(bodyShield * 1.02))}%
                          </span>
                        </div>
                      </div>
                      <div className="text-[10px] text-sky-400 font-sans font-semibold">
                        {bodyShield >= 70 ? "Strong" : "Permeable"}
                      </div>
                    </div>

                    {/* Energy Level */}
                    <div className="flex flex-col items-center text-center space-y-2">
                      <span className="text-[10px] uppercase tracking-widest font-mono text-zinc-400 font-bold">
                        Energy
                      </span>
                      <div className="relative w-16 h-16 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="32"
                            cy="32"
                            r="24"
                            className="stroke-zinc-800 fill-none"
                            strokeWidth="3.5"
                          />
                          <circle
                            cx="32"
                            cy="32"
                            r="24"
                            className="fill-none transition-all duration-1000 ease-out"
                            stroke="#f59e0b"
                            strokeWidth="3.5"
                            strokeDasharray={2 * Math.PI * 24}
                            strokeDashoffset={(2 * Math.PI * 24) * (1 - Math.min(100, Math.round(100 - fireLoad * 0.9)) / 100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-xs font-bold text-white font-mono">
                            {Math.min(100, Math.round(100 - fireLoad * 0.9))}%
                          </span>
                        </div>
                      </div>
                      <div className="text-[10px] text-amber-400 font-sans font-semibold">
                        {fireLoad <= 40 ? "Normal" : "Fatigued"}
                      </div>
                    </div>

                  </div>

                </div>

                {/* INFLAMMATION BANK Block */}
                <div className="bg-zinc-900/40 rounded-2xl p-6 border border-zinc-900/60 space-y-5 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-zinc-950 border border-zinc-900 text-zinc-300">
                        <Activity className="w-4 h-4 text-rose-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white font-sans">
                          Inflammation Bank
                        </h3>
                        <p className="text-[10px] text-zinc-500 font-sans">
                          Click any item to consume and simulate live bio-defense response
                        </p>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono text-zinc-400 bg-zinc-950/80 px-2.5 py-1 rounded border border-zinc-900">
                      Baseline: {homePeriod === "3day" ? "3-Day Average" : "Daily Check"}
                    </div>
                  </div>

                  {/* Food items list */}
                  <div className="space-y-3.5">
                    {(() => {
                      const getDynamicFoodsList = () => {
                        if (!Array.isArray(history) || history.length === 0) {
                          // Return beautiful default educational list
                          return [
                            { name: "Broccoli", score: 10, isShield: true, icon: "🥦", description: "+10 Shield / -5 Fire", shieldDiff: 10, fireDiff: -5 },
                            { name: "Green Tea", score: 10, isShield: true, icon: "🍵", description: "+10 Shield / -5 Fire", shieldDiff: 10, fireDiff: -5 },
                            { name: "Fried Chicken", score: -20, isShield: false, icon: "🍗", description: "+20 Fire / -15 Shield", shieldDiff: -15, fireDiff: 20 },
                            { name: "Bubble Tea", score: -21, isShield: false, icon: "🧋", description: "+21 Fire / -15 Shield", shieldDiff: -15, fireDiff: 21 }
                          ];
                        }

                        // Extract foods from history!
                        const list: Array<{
                          name: string;
                          score: number;
                          isShield: boolean;
                          icon: string;
                          description: string;
                          shieldDiff: number;
                          fireDiff: number;
                        }> = [];

                        const seenNames = new Set<string>();

                        const translateToEnglish = (name: string): string => {
                          const mapping: Record<string, string> = {
                            "烤全魚佐馬鈴薯與番茄": "Grilled Whole Fish with Potatoes & Tomatoes",
                            "蒲燒鰻魚飯": "Kabayaki Eel Rice (Unadon)",
                            "鮮蔬玉米番茄堅果沙拉": "Fresh Salad with Corn, Tomato & Nuts",
                            "炸魚漢堡": "Fried Fish Burger",
                            "夜市鹽酥雞與炸薯條": "Night Market Fried Chicken & Fries",
                            "納豆秋葵溫泉蛋養腸黏膜碗": "Okra, Natto & Egg Anti-Inflame Bowl",
                            "香煎野生鮭魚與冷壓橄欖油時蔬": "Grilled Salmon with Veggies & Olive Oil"
                          };
                          return mapping[name.trim()] || name.trim();
                        };

                        history.forEach(item => {
                          const v = item?.verdict;
                          if (!v) return;
                          const rawName = v.food_name_en || v.food_name_zh;
                          if (!rawName) return;

                          const translatedName = translateToEnglish(rawName);
                          const normName = translatedName;
                          if (seenNames.has(normName.toLowerCase())) return;
                          seenNames.add(normName.toLowerCase());

                          const antiScore = typeof v.anti_inflammatory_score === "number" ? v.anti_inflammatory_score : 50;
                          const isShield = antiScore >= 50;
                          const displayScore = antiScore - 50; // e.g. 70 -> +20 Shield, 30 -> -20 Fire

                          let description = "";
                          let shieldDiff = 0;
                          let fireDiff = 0;

                          if (isShield) {
                            shieldDiff = Math.max(1, displayScore);
                            fireDiff = -Math.round(shieldDiff / 2);
                            description = `+${shieldDiff} Shield / ${fireDiff} Fire`;
                          } else {
                            fireDiff = Math.max(1, Math.abs(displayScore));
                            shieldDiff = -Math.round(fireDiff * 0.75);
                            description = `+${fireDiff} Fire / ${shieldDiff} Shield`;
                          }

                          list.push({
                            name: normName,
                            score: displayScore,
                            isShield,
                            icon: getFoodEmoji(normName),
                            description,
                            shieldDiff,
                            fireDiff
                          });
                        });

                        // Show up to 4 items
                        return list.slice(0, 4);
                      };

                      return getDynamicFoodsList().map((food, idx) => {
                        const isPositive = food.isShield;
                        return (
                          <div key={idx} className="p-3.5 bg-zinc-950/40 hover:bg-zinc-950/80 rounded-xl border border-zinc-900/40 flex items-center justify-between transition-all group animate-fade-in">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{food.icon}</span>
                              <div>
                                <div className="text-xs font-bold text-zinc-200">{food.name}</div>
                                <div className={`text-[9px] font-mono font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                                  {food.description}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              {/* Custom progress bar */}
                              <div className="hidden sm:flex items-center gap-1 w-24">
                                <div className={`h-1.5 rounded-full w-full shadow-md ${
                                  isPositive 
                                    ? 'bg-emerald-500 shadow-emerald-500/20' 
                                    : 'bg-rose-500 shadow-rose-500/20'
                                }`} />
                              </div>
                              
                              <div className={`text-xs font-mono font-bold pr-2 ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {isPositive ? `+${food.score}` : food.score}
                              </div>

                              <button
                                onClick={() => {
                                  setBodyShield(prev => Math.max(0, Math.min(100, prev + food.shieldDiff)));
                                  setFireLoad(prev => Math.max(0, Math.min(100, prev + food.fireDiff)));
                                }}
                                className={`p-1.5 rounded-lg transition-all cursor-pointer active:scale-90 flex items-center justify-center gap-1 px-3 ${
                                  isPositive
                                    ? 'bg-emerald-950/40 text-emerald-400 hover:bg-emerald-500 hover:text-white border border-emerald-500/20'
                                    : 'bg-rose-950/40 text-rose-400 hover:bg-rose-500 hover:text-white border border-rose-500/20'
                                }`}
                              >
                                <Plus className="w-3.5 h-3.5 stroke-[3]" />
                                <span className="text-[10px] font-bold font-sans">Consume</span>
                              </button>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {/* Actions row */}
                  <div className="flex flex-col sm:flex-row gap-3 pt-4 justify-between items-center">
                    <button
                      onClick={() => {
                        setBodyShield(72);
                        setFireLoad(38);
                        setHomePeriod("3day");
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-900 border border-zinc-850 transition-all text-xs font-semibold cursor-pointer flex items-center justify-center gap-2"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reset to Baseline
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab("verdict");
                      }}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white shadow-lg shadow-orange-950/20 transition-all text-xs font-bold cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      Audit New Meal (Meal Checker)
                    </button>
                  </div>

                </div>
              </div>
            )}

            {activeTab === "history" && (
              <HistoryLedger
                history={history}
                onClear={clearHistory}
                onLoadDemo={loadDemoHistory}
                onSelect={(item) => {
                  const v = item.verdict;
                  if (!v) return;
                  setVerdict(v);
                  setPreviewUrl(item.image);
                  setIsHomeCooked(item.isHomeCooked);
                  setAdditionalNotes(item.additionalNotes || "");
                  if (item.isHomeCooked) {
                    setHomeCookedTags(item.selectedTags || []);
                  } else {
                    setRestaurantTags(item.selectedTags || []);
                  }
                  setBiometricTags(item.biometricTags || []);
                  setActiveTab("verdict");
                }}
                onDelete={deleteHistoryItem}
              />
            )}

            {activeTab === "trend" && (
              <div className="bg-zinc-900/60 rounded-xl p-4 sm:p-5 min-h-[450px] space-y-4 sm:space-y-6 animate-fade-in">
                
                <div className="space-y-2 border-b border-zinc-800/40 pb-3">
                  <div className="flex justify-between items-center">
                    <div className="text-[10px] uppercase font-sans text-zinc-500 font-bold tracking-wider">
                      Select Observation Interval
                    </div>
                    <button
                      onClick={loadDemoHistory}
                      className="text-[10px] font-bold text-orange-400 hover:text-orange-300 transition-colors bg-orange-950/15 border border-orange-900/30 px-2.5 py-1 rounded-md cursor-pointer flex items-center gap-1 hover:bg-orange-950/25 active:scale-95"
                    >
                      ⚡ Populate 3-Month History
                    </button>
                  </div>
                  
                  {/* Interval selection capsule */}
                  <div className="grid grid-cols-5 bg-zinc-950 border border-zinc-900 p-1 rounded-lg w-full">
                    {[
                      { days: 7, label: "1 Week" },
                      { days: 14, label: "2 Weeks" },
                      { days: 30, label: "30 Days" },
                      { days: 90, label: "90 Days" },
                      { days: 365, label: "All time" }
                    ].map((range) => {
                      const isActive = trendDays === range.days;
                      return (
                        <button
                          key={range.days}
                          onClick={() => setTrendDays(range.days)}
                          disabled={history.length === 0}
                          className={`py-2 text-[10px] sm:text-xs font-black tracking-wide font-sans rounded-md transition-all flex items-center justify-center cursor-pointer ${
                            history.length === 0
                              ? "text-zinc-700 cursor-not-allowed opacity-40"
                              : isActive
                              ? "bg-zinc-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                              : "text-zinc-500 hover:text-zinc-350"
                          }`}
                        >
                          {range.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Interval Description with quiet styling */}
                  <div className="text-[10px] sm:text-xs text-zinc-500 font-sans flex items-start gap-1 pl-1 pt-0.5 leading-tight">
                    <span className="text-zinc-650 font-medium">p.s.</span>
                    <div className="text-zinc-400">
                      <span className="font-semibold">
                        {[
                          { days: 7, label: "1 Week" },
                          { days: 14, label: "2 Weeks" },
                          { days: 30, label: "30 Days" },
                          { days: 90, label: "90 Days" },
                          { days: 365, label: "All time" }
                        ].find(r => r.days === trendDays)?.label || "1 Week"}:
                      </span>{" "}
                      <span>
                        {[
                          { days: 7, desc: "Perfect for assessing immediate anti-inflammatory progress." },
                          { days: 14, desc: "Ideal for tracking short-term adaptations from recent dietary modifications." },
                          { days: 30, desc: "The golden window for establishing consistent anti-inflammatory habits." },
                          { days: 90, desc: "Captures metabolic shifts, anti-aging progress, and long-term biological marker trends." },
                          { days: 365, desc: "A comprehensive audit of your lifelong cellular health trajectory." }
                        ].find(r => r.days === trendDays)?.desc || ""}
                      </span>
                    </div>
                  </div>
                </div>

                {history.length === 0 ? (
                  <div className="text-center py-16 text-zinc-500 font-sans space-y-4">
                    <Info className="w-10 h-10 text-zinc-650 mx-auto" />
                    <p className="text-xs font-semibold text-zinc-300">Insufficient Historical Scan Data</p>
                    <p className="text-[11px] text-zinc-550 max-w-sm mx-auto">
                      The Trend Agent requires at least one local scan record to run its analysis. Perform a few scans from the Left Control Panel, or instantly load our gorgeous pre-built 3-month timeline dataset.
                    </p>
                     <button
                      onClick={loadDemoHistory}
                      className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white shadow-lg transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      ⚡ Populate 3-Month History Logs
                    </button>
                  </div>
                ) : (() => {
                  const localMetrics = getLocalTrendMetrics(trendDays);
                  const activeRisk = trendData?.risk_level || localMetrics.risk_level;
                  const activeAvgInflammation = trendData ? (100 - trendData.avg_score) : (100 - localMetrics.avg_score);
                  const activeAntiFoods = trendData?.top_anti_inflammatory_foods || localMetrics.top_anti_inflammatory_foods;
                  const activeProFoods = trendData?.top_pro_inflammatory_foods || localMetrics.top_pro_inflammatory_foods;

                  const cutoffDate = new Date();
                  cutoffDate.setDate(cutoffDate.getDate() - trendDays);
                  const filteredHistory = history.filter(item => {
                    if (!item.timestamp) return false;
                    const itemDate = new Date(item.timestamp);
                    return itemDate >= cutoffDate;
                  });
                  const chartHistory = filteredHistory;

                  return (
                    <div className="space-y-6">
                      
                      {/* Seamless modern chart placed at the very top (first priority) */}
                      <div className="py-1 space-y-2.5">
                        <div>
                          <h4 className="text-[11px] font-black uppercase text-zinc-400 tracking-wider font-sans">
                            Inflammation Trajectory Chart
                          </h4>
                        </div>

                        <div className="h-56 sm:h-72 md:h-80 w-full">
                          <MetricRadarChart history={chartHistory} trendDays={trendDays} />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        
                        {/* Left side (cols 1-2): Oxidative Risk & Average Score */}
                        <div className="md:col-span-2 bg-zinc-950 border border-zinc-850 rounded-lg p-4 flex flex-col justify-between space-y-4 hover:border-zinc-800 transition-colors">
                          <div className="space-y-3">
                            <div className="text-[10px] font-sans text-zinc-500 uppercase font-bold tracking-wider">
                              Oxidative Stress Risk
                            </div>
                            <div>
                              <span className={`px-2.5 py-1 rounded-md text-[10px] font-black inline-flex items-center gap-1.5 ${
                                localMetrics.isEmpty
                                  ? 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                                  : activeRisk === 'High' 
                                  ? 'bg-rose-950/40 text-rose-400 border border-rose-900/50' 
                                  : activeRisk === 'Medium' 
                                  ? 'bg-orange-950/40 text-orange-400 border border-orange-900/50' 
                                  : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50'
                              }`}>
                                {localMetrics.isEmpty ? 'NO DATA' : activeRisk === 'High' ? 'HIGH RISK' : activeRisk === 'Medium' ? 'MEDIUM RISK' : 'LOW RISK'}
                              </span>
                            </div>
                            <p className="text-[10px] text-zinc-550 leading-relaxed">
                              Assesses cellular membrane lipid peroxidation & mitochondrial load
                            </p>
                          </div>

                          <div className="pt-4 border-t border-zinc-900 space-y-2">
                            <div className="text-[10px] font-sans text-zinc-500 uppercase font-bold tracking-wider">
                              Average Inflammation
                            </div>
                            <div className="text-3xl font-black font-mono tracking-tight flex items-baseline gap-1">
                              <span className={`${
                                localMetrics.isEmpty 
                                  ? "text-zinc-500" 
                                  : activeAvgInflammation >= 56 
                                  ? "text-rose-400" 
                                  : activeAvgInflammation >= 30 
                                  ? "text-orange-400" 
                                  : "text-emerald-400"
                              }`}>
                                {localMetrics.isEmpty ? "--" : activeAvgInflammation}
                              </span>
                              {!localMetrics.isEmpty && <span className="text-sm text-zinc-550 font-normal">/ 100</span>}
                            </div>
                            <div className="text-[10px] text-zinc-550 leading-normal">
                              &lt; 30 is optimal anti-inflammatory state, &gt; 55 indicates severe stress
                            </div>
                          </div>
                        </div>

                        {/* Right side (cols 3-5): Overall Verdict */}
                        <div className="md:col-span-3 bg-zinc-950 border border-zinc-850 rounded-lg p-4 flex flex-col justify-between hover:border-zinc-800 transition-colors">
                          <div className="space-y-3">
                            <div className="text-[10px] font-sans text-zinc-500 uppercase font-bold tracking-wider flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                localMetrics.isEmpty
                                  ? 'bg-zinc-650'
                                  : activeRisk === 'High' ? 'bg-rose-500' : activeRisk === 'Medium' ? 'bg-orange-500' : 'bg-emerald-500'
                              } animate-pulse`} />
                              Overall Verdict
                            </div>
                            
                            <div className="text-xs font-normal text-zinc-200 leading-relaxed font-sans pr-2">
                              {localMetrics.isEmpty ? (
                                <span className="text-zinc-500 italic block py-2">No food logs recorded during this specific time window. Your cellular metrics and expert bio-auditor verdict will populate here once you register historical meals.</span>
                              ) : trendData?.overall_verdict ? (
                                parseVerdictText(trendData.overall_verdict, trendData.risk_level)
                              ) : (
                                parseBoldText(getDefaultSlangVerdict(localMetrics.risk_level, 100 - localMetrics.avg_score))
                              )}
                            </div>
                          </div>

                          <div className="text-[10px] text-zinc-550 pt-3 border-t border-zinc-900 mt-4">
                            Inferred intelligently across {filteredHistory.length} active window scans (Quota Safe)
                          </div>
                        </div>

                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        
                        <div className="p-3.5 bg-zinc-950 rounded-lg border border-zinc-850">
                          <span className="text-[10px] text-zinc-500 font-semibold block uppercase">
                            Detected Inflammation Neutralizers
                          </span>
                          <div className="flex flex-wrap gap-2 mt-2.5">
                            {activeAntiFoods && activeAntiFoods.length > 0 ? (
                              activeAntiFoods.map((food: string, i: number) => (
                                <span key={i} className="px-2 py-1 rounded-md text-xs font-medium bg-emerald-950/40 border border-emerald-900/40 text-emerald-400">
                                  {food}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-zinc-550 italic">No notable anti-inflammatory foods detected in recent scans. Incorporate EVOO, blueberries, or okra.</span>
                            )}
                          </div>
                        </div>

                        <div className="p-3.5 bg-zinc-950 rounded-lg border border-zinc-850">
                          <span className="text-[10px] text-zinc-500 font-semibold block uppercase">
                            High-Risk Inflammatory Triggers
                          </span>
                          <div className="flex flex-wrap gap-2 mt-2.5">
                            {activeProFoods && activeProFoods.length > 0 ? (
                              activeProFoods.map((food: string, i: number) => (
                                <span key={i} className="px-2 py-1 rounded-md text-xs font-medium bg-rose-950/40 border border-rose-900/40 text-rose-400">
                                  {food}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-zinc-550 italic">Excellent! No major pro-inflammatory trigger foods detected.</span>
                            )}
                          </div>
                        </div>

                      </div>

                      {/* Report Dossier card */}
                      <div className="bg-zinc-950/80 border border-zinc-850 p-5 rounded-lg space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-zinc-850 pb-2.5 gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <FileText className="w-4 h-4 text-orange-400 flex-shrink-0" />
                            <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wide">
                              Report Dossier • Elite Analytics Synthesis
                            </h4>
                            {trendData && !trendLoading && trendData.model_used && (
                              <span className="text-[10px] bg-indigo-950/50 text-indigo-300 border border-indigo-900/50 px-2 py-0.5 rounded font-mono font-semibold flex items-center gap-1" title="The specific AI model that compiled this report.">
                                🤖 {trendData.model_used}
                              </span>
                            )}
                          </div>
                          
                          {trendData && !trendLoading && (
                            <button
                              onClick={() => runTrendAgent(trendDays)}
                              className="px-2.5 py-1 text-[9px] font-mono font-bold uppercase rounded bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white transition-all cursor-pointer border border-zinc-800"
                            >
                              Regenerate Report
                            </button>
                          )}
                        </div>

                        {trendLoading ? (
                          <div className="py-12 text-center space-y-3.5">
                            <div className="h-7 w-7 border-2 border-zinc-800 border-t-orange-500 rounded-full animate-spin mx-auto flex items-center justify-center text-orange-500">
                              <Flame className="w-3 h-3 animate-pulse" />
                            </div>
                            <div className="text-center font-mono text-[9px] text-orange-400">
                              <p className="animate-pulse">SYNTHESIZING REPORT DOSSIER USING LITE METRIC LAYERS...</p>
                              <p className="delay-100 animate-pulse text-zinc-550">Estimated time: 3-5 seconds</p>
                            </div>
                          </div>
                        ) : trendError ? (
                          <div className="bg-rose-950/20 border border-rose-900/40 p-3 rounded-lg flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-rose-500 mt-0.5 flex-shrink-0" />
                            <div className="text-xs text-rose-400">
                              <span className="font-bold block">AI Report Generation Failed:</span>
                              <p className="mt-0.5">{trendError}</p>
                              <button
                                onClick={() => runTrendAgent(trendDays)}
                                className="mt-2 px-2.5 py-1 text-[10px] font-bold rounded bg-rose-950/60 text-rose-300 hover:bg-rose-900/50 transition-all border border-rose-500/20"
                              >
                                Retry Report Generation
                              </button>
                            </div>
                          </div>
                        ) : trendData ? (
                          <MarkdownViewer text={trendData.analysis_markdown} />
                        ) : (
                          <div className="py-6 px-4 text-center space-y-4">
                            <Sparkles className="w-8 h-8 text-orange-400/80 mx-auto animate-pulse" />
                            <div className="space-y-1">
                              <h5 className="text-xs font-bold text-zinc-200">Elite AI Report Dossier Available</h5>
                              <p className="text-[11px] text-zinc-550 max-w-sm mx-auto">
                                Synthesize clinical-grade biological markers, cellular stress ratios, and custom diet countermeasures from your recent scans.
                              </p>
                            </div>
                            <button
                              onClick={() => runTrendAgent(trendDays)}
                              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold cursor-pointer transition-all shadow-md shadow-orange-950/20 active:scale-95 flex items-center justify-center gap-1.5 mx-auto"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              Generate AI Report Dossier
                            </button>
                          </div>
                        )}
                      </div>

                    </div>
                  );
                })()}

              </div>
            )}

            {activeTab === "ingredient" && (
              <div className="space-y-6 animate-fade-in">
                {/* Visual Header Banner */}
                <div className="bg-zinc-900/40 border border-zinc-900 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-orange-400" />
                      <h3 className="text-sm font-bold text-zinc-200 tracking-wide font-sans">
                        Gut Bio-Active & Ingredient Auditor
                      </h3>
                    </div>
                    <p className="text-xs text-zinc-400 font-sans">
                      Verify cellular inflammatory profiles, lipid oxidation thresholds, and direct microbiome prebiotic activity.
                    </p>
                  </div>
                  <div className="hidden sm:flex items-center gap-4 text-right">
                    <div className="p-2 bg-emerald-950/20 border border-emerald-900/40 rounded-lg">
                      <span className="block text-[9px] text-zinc-500 uppercase font-mono font-bold">Database Coverage</span>
                      <span className="text-xs font-bold text-emerald-400 font-sans">100% Bio-actives</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left Column: Explorer Board */}
                  <div className="lg:col-span-5 space-y-5">
                    {/* Search & Inputs */}
                    <div className="bg-zinc-900/60 rounded-xl p-5 border border-zinc-850/60 space-y-4">
                      <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider font-semibold">
                        Search Ingredient Profile
                      </label>
                      <div className="relative flex gap-2">
                        <div className="relative flex-1">
                          <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-zinc-500">
                            <Search className="w-3.5 h-3.5" />
                          </span>
                          <input
                            type="text"
                            value={ingredientSearchText}
                            onChange={(e) => setIngredientSearchText(e.target.value)}
                            placeholder="Type an ingredient (e.g. Okra, Soybean Oil)..."
                            className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-750 focus:border-orange-500 rounded-lg pl-8 pr-3 py-2 text-xs text-white focus:outline-hidden font-sans transition-all"
                            onKeyDown={(e) => e.key === "Enter" && inspectIngredient()}
                          />
                        </div>
                        <button
                          onClick={() => inspectIngredient()}
                          disabled={ingredientLoading || !ingredientSearchText.trim()}
                          className="bg-orange-600 hover:bg-orange-500 disabled:bg-zinc-900 disabled:border-zinc-850 disabled:text-zinc-650 text-white font-bold text-xs py-2 px-4 rounded-lg border border-orange-500/30 disabled:border-zinc-800 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
                        >
                          {ingredientLoading ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            "Inspect"
                          )}
                        </button>
                      </div>

                      {/* Organized Bento Category Quick-select Grid */}
                      <div className="space-y-4 pt-1.5">
                        {/* Anti-Inflammatory Superstars */}
                        <div className="space-y-1.5">
                          <span className="block text-[9px] font-mono text-emerald-400 uppercase tracking-wider font-bold flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            🌱 Gut Healing & Anti-Inflammatory
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { label: "Turmeric", value: "Turmeric" },
                              { label: "Natto", value: "Natto" },
                              { label: "Okra", value: "Okra" },
                              { label: "Salmon", value: "Salmon" },
                              { label: "Olive Oil", value: "Olive Oil" },
                              { label: "Green Tea", value: "Green Tea" },
                              { label: "Avocado", value: "Avocado" },
                              { label: "Ginger", value: "Ginger" },
                              { label: "Garlic", value: "Garlic" },
                              { label: "Blueberry", value: "Blueberry" }
                            ].map((tag) => (
                              <button
                                key={tag.value}
                                onClick={() => {
                                  setIngredientSearchText(tag.value);
                                  inspectIngredient(tag.value);
                                }}
                                className={`px-2 py-1 rounded-md text-[10px] bg-emerald-950/15 hover:bg-emerald-950/30 border border-emerald-900/30 text-emerald-400 hover:text-emerald-200 hover:border-emerald-700 transition-all font-sans font-semibold cursor-pointer flex items-center gap-1 active:scale-95 ${
                                  ingredientSearchText.toLowerCase() === tag.value.toLowerCase() ? "ring-1 ring-emerald-500 bg-emerald-950/40 border-emerald-600 text-emerald-100" : ""
                                }`}
                              >
                                {tag.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Pro-Inflammatory Hazards */}
                        <div className="space-y-1.5 pt-1">
                          <span className="block text-[9px] font-mono text-rose-400 uppercase tracking-wider font-bold flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
                            🔥 Inflammatory Triggers (Oxidative / AGEs)
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { label: "Soybean Oil", value: "Soybean Oil" },
                              { label: "Refined Sugar", value: "Refined Sugar" },
                              { label: "Sausage", value: "Sausage" },
                              { label: "White Bread", value: "White Bread" },
                              { label: "Fried Chicken", value: "Fried Chicken" },
                              { label: "Instant Noodles", value: "Instant Noodles" }
                            ].map((tag) => (
                              <button
                                key={tag.value}
                                onClick={() => {
                                  setIngredientSearchText(tag.value);
                                  inspectIngredient(tag.value);
                                }}
                                className={`px-2 py-1 rounded-md text-[10px] bg-rose-950/15 hover:bg-rose-950/30 border border-rose-900/30 text-rose-400 hover:text-rose-200 hover:border-rose-700 transition-all font-sans font-semibold cursor-pointer flex items-center gap-1 active:scale-95 ${
                                  ingredientSearchText.toLowerCase() === tag.value.toLowerCase() ? "ring-1 ring-rose-500 bg-rose-950/40 border-rose-600 text-rose-100" : ""
                                }`}
                              >
                                {tag.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bio-metrics Indicator Widget */}
                    <div className="bg-zinc-900/30 border border-zinc-900 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <Activity className="w-3.5 h-3.5 text-zinc-400 animate-pulse" />
                        <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-zinc-400">
                          Intestinal Integrity Metrics
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 text-zinc-500 font-mono text-[9px] leading-relaxed">
                        <div className="bg-zinc-950/40 border border-zinc-900/60 p-2.5 rounded-lg space-y-1">
                          <span className="text-zinc-400 font-semibold block">Prebiotic Precursors</span>
                          <span className="text-emerald-400 font-bold block text-xs">Akkermansia Food</span>
                          <span className="text-zinc-500">Stimulates protective mucin secretion and fuels enterocyte defense.</span>
                        </div>
                        <div className="bg-zinc-950/40 border border-zinc-900/60 p-2.5 rounded-lg space-y-1">
                          <span className="text-zinc-400 font-semibold block">Seed Oil Oxidation</span>
                          <span className="text-rose-400 font-bold block text-xs">Lipid Peroxidation</span>
                          <span className="text-zinc-500">Triggers cellular oxidative stress and compromises mitochondrial walls.</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Beautiful Glowing Audit Display Screen */}
                  <div className="lg:col-span-7 flex flex-col h-full">
                    {ingredientLoading ? (
                      <div className="flex-1 min-h-[350px] bg-zinc-900/60 border border-zinc-850/60 rounded-xl p-8 flex flex-col items-center justify-center space-y-4">
                        <div className="relative">
                          <div className="h-10 w-10 border border-zinc-800 border-t-orange-500 rounded-full animate-spin" />
                          <Activity className="w-4 h-4 text-orange-400 absolute inset-0 m-auto animate-pulse" />
                        </div>
                        <div className="space-y-1.5 text-center">
                          <h4 className="text-xs font-bold text-zinc-300 font-sans">Evaluating Bio-active Profile</h4>
                          <p className="text-[10px] text-orange-400 font-mono animate-pulse uppercase tracking-widest">
                            Analyzing cellular pathways and prebiotic impact...
                          </p>
                        </div>
                      </div>
                    ) : ingredientError ? (
                      <div className="flex-1 min-h-[350px] bg-zinc-900/60 border border-zinc-850/60 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-3">
                        <Info className="w-8 h-8 text-rose-500" />
                        <h4 className="text-xs font-bold text-zinc-300 font-sans">Audit Analysis Error</h4>
                        <p className="text-xs text-rose-400 font-mono max-w-sm">{ingredientError}</p>
                      </div>
                    ) : ingredientResult && ingredientResult.success ? (() => {
                      const score = ingredientResult.data.inflammation_score;
                      const isHigh = score >= 56;
                      const isMid = score >= 21 && score < 56;
                      
                      // Dynamic intelligent substitutes lookup based on matched terms
                      let swapInfo = "";
                      let synergyInfo = "";
                      const nameLower = (ingredientResult.data.ingredient || "").toLowerCase();

                      if (nameLower.includes("soybean") || nameLower.includes("oil")) {
                        swapInfo = "Extra Virgin Olive Oil, Ghee (clarified butter), Avocado Oil, or Grass-fed Butter.";
                      } else if (nameLower.includes("sugar")) {
                        swapInfo = "Monk fruit extract, Stevia, or Raw local Honey in trace moderation.";
                      } else if (nameLower.includes("bread") || nameLower.includes("wheat")) {
                        swapInfo = "Authentic slow-fermented Sourdough, Almond flour flatbreads, or Lettuce wraps.";
                      } else if (nameLower.includes("chicken") || nameLower.includes("fried")) {
                        swapInfo = "Air-fried or convection-baked chicken dredged in arrowroot starch and brushed with Avocado oil.";
                      } else if (nameLower.includes("sausage") || nameLower.includes("meat")) {
                        swapInfo = "Grass-fed steak, pastured organic chicken thighs, or wild-caught sockeye salmon.";
                      } else if (nameLower.includes("noodle")) {
                        swapInfo = "Konjac (Shirataki) noodles, Kelp noodles, Buckwheat Soba, or zucchini ribbons.";
                      }

                      // Synergy boosters for healthy bio-actives
                      if (nameLower.includes("turmeric")) {
                        synergyInfo = "Pair with 1/4 tsp organic Black Pepper (piperine) to increase cellular curcumin absorption by up to 2000%.";
                      } else if (nameLower.includes("natto")) {
                        synergyInfo = "Consume raw and unheated with high-quality avocado fats to protect active nattokinase enzymes from stomach acid.";
                      } else if (nameLower.includes("green tea")) {
                        synergyInfo = "Add a generous squeeze of fresh lemon; Vitamin C significantly increases EGCG catechin bioavailability.";
                      } else if (nameLower.includes("okra")) {
                        synergyInfo = "Steam lightly rather than boiling to preserve mucosal water-soluble polysaccharide mucilage fibers.";
                      } else if (nameLower.includes("salmon")) {
                        synergyInfo = "Pair with wild rosemary and lemon to prevent oxidation of delicate high-dose Omega-3 (EPA/DHA) double bonds.";
                      } else if (nameLower.includes("blueberry")) {
                        synergyInfo = "Incorporate with a touch of grass-fed pasture fat (like full-fat Greek yogurt) to double absorption of anthocyanins.";
                      } else if (nameLower.includes("olive")) {
                        synergyInfo = "Keep strictly uncooked and drizzle fresh to preserve oleocanthal polyphenols which act as natural COX inhibitors.";
                      } else if (nameLower.includes("garlic")) {
                        synergyInfo = "Crush and expose to room temperature air for 10 minutes before cooking to synthesize maximum active allicin.";
                      } else if (nameLower.includes("ginger")) {
                        synergyInfo = "Steep raw ginger skin-on with hot water and lemon slices for an active gingerol prebiotic digestif tonic.";
                      } else if (nameLower.includes("avocado")) {
                        synergyInfo = "Drizzle with extra virgin olive oil and a pinch of unrefined sea salt to unlock fat-soluble carotenoids.";
                      }

                      return (
                        <div className="flex-1 bg-zinc-900/60 border border-zinc-850/60 rounded-xl p-5 space-y-5 animate-fade-in flex flex-col justify-between">
                          <div className="space-y-4">
                            {/* Header details with glow indicators */}
                            <div className="flex items-start justify-between gap-4">
                              <div className="space-y-1">
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                  isHigh 
                                    ? "bg-rose-950/45 text-rose-400 border border-rose-900/30" 
                                    : isMid 
                                    ? "bg-orange-950/45 text-orange-400 border border-orange-900/30" 
                                    : "bg-emerald-950/45 text-emerald-400 border border-emerald-900/30"
                                }`}>
                                  {isHigh ? "🔥 Severe Inflammatory Trigger" : isMid ? "⚠️ Caution / Glycemic Stressor" : "🌱 Active Gut Shield"}
                                </span>
                                <h3 className="text-base font-bold text-zinc-100 font-sans tracking-tight">
                                  {ingredientResult.data.ingredient}
                                </h3>
                              </div>

                              <div className="text-right flex-shrink-0">
                                <span className="text-[9px] text-zinc-500 font-mono uppercase block">Inflame Index</span>
                                <span className={`text-3xl font-black font-mono leading-none ${
                                  isHigh ? "text-rose-400" : isMid ? "text-orange-400" : "text-emerald-400"
                                }`}>
                                  {score}
                                  <span className="text-zinc-650 text-xs font-normal">/100</span>
                                </span>
                              </div>
                            </div>

                            {/* Spectrum Slider bar */}
                            <div className="space-y-2.5 bg-zinc-950/50 p-4 rounded-xl border border-zinc-900/80">
                              <div className="flex justify-between text-[9px] font-mono text-zinc-500 font-semibold uppercase">
                                <span>Anti-inflammatory (0)</span>
                                <span>Neutral (50)</span>
                                <span>Pro-inflammatory (100)</span>
                              </div>
                              <div className="relative h-2.5 w-full bg-gradient-to-r from-emerald-500 via-orange-400 to-rose-500 rounded-full">
                                {/* Sliding dot positioned based on score */}
                                <div 
                                  className="absolute -top-1 w-4.5 h-4.5 bg-zinc-100 border border-zinc-950 rounded-full shadow-[0_0_10px_rgba(255,255,255,0.4)] flex items-center justify-center transition-all duration-500 ease-out"
                                  style={{ left: `calc(${score}% - 9px)` }}
                                >
                                  <div className={`w-1.5 h-1.5 rounded-full ${isHigh ? "bg-rose-500" : isMid ? "bg-orange-500" : "bg-emerald-500"}`}></div>
                                </div>
                              </div>
                            </div>

                            {/* Detail Explanatory Box */}
                            <div className="space-y-1.5">
                              <span className="block text-[9px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">
                                Cellular Pathway Analysis
                              </span>
                              <p className="text-xs text-zinc-200 leading-relaxed font-sans bg-zinc-950/30 p-4 rounded-lg border border-zinc-900">
                                {ingredientResult.data.reason}
                              </p>
                            </div>

                            {/* Intestinal Barrier Threat or Support Rating */}
                            <div className="p-3 bg-zinc-950/40 border border-zinc-900 rounded-lg space-y-1">
                              <span className="text-[9px] text-zinc-500 font-mono uppercase font-semibold block">Intestinal Mucosa Vector</span>
                              <div className="flex items-start gap-2 text-xs">
                                {isHigh ? (
                                  <>
                                    <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                                    <span className="text-zinc-300">
                                      <strong className="text-rose-400">Lipopolysaccharide (LPS) Risk:</strong> Feeds opportunistic proteobacteria, threatening intestinal tight junction protein integrity (occludin / zonulin).
                                    </span>
                                  </>
                                ) : isMid ? (
                                  <>
                                    <Info className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                                    <span className="text-zinc-300">
                                      <strong className="text-orange-400">Glycemic Mitigation:</strong> Pure starch or sugar profile requires fiber buffering to prevent sudden microvascular cytokine distress.
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                                    <span className="text-zinc-300">
                                      <strong className="text-emerald-400">Intestinal Barrier Support:</strong> Enriches protective Akkermansia muciniphila or Bifidobacterium cultures, nourishing the protective gut mucosal lining.
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Dynamic Smart Swap or Synergy Section */}
                          {(swapInfo || synergyInfo) && (
                            <div className={`mt-4 p-4 rounded-xl border ${
                              isHigh 
                                ? "bg-rose-950/15 border-rose-900/30 text-rose-300" 
                                : "bg-emerald-950/15 border-emerald-900/30 text-emerald-300"
                            }`}>
                              <span className="block text-[9px] font-mono uppercase tracking-wider font-bold mb-1">
                                {isHigh ? "💡 Premium Gut Health Substitutes" : "🔥 Bio-availability Synergy Booster"}
                              </span>
                              <p className="text-xs leading-relaxed font-sans text-zinc-300">
                                {isHigh ? swapInfo : synergyInfo}
                              </p>
                            </div>
                          )}

                          {/* Footer Info */}
                          <div className="pt-3 border-t border-zinc-900/85 flex justify-between items-center text-[10px] text-zinc-500 font-mono">
                            <span>Verifiable Audit</span>
                            <span>Source: {ingredientResult.source}</span>
                          </div>
                        </div>
                      );
                    })() : (
                      /* Standby State with Stunning UI and floating visual graphics */
                      <div className="flex-1 min-h-[350px] bg-zinc-900/60 border border-zinc-850/60 rounded-xl p-8 flex flex-col items-center justify-center text-center space-y-6 animate-fade-in">
                        <div className="relative">
                          {/* Pulsing glow circles in background */}
                          <div className="absolute inset-0 bg-orange-500/10 rounded-full filter blur-xl scale-125 animate-pulse" />
                          <div className="w-16 h-16 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center relative">
                            <Compass className="w-7 h-7 text-zinc-500 animate-spin-slow" />
                          </div>
                        </div>

                        <div className="space-y-2 max-w-sm">
                          <h4 className="text-xs font-bold text-zinc-200 font-sans">Audit Panel Standby</h4>
                          <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                            No ingredient selected for deep-dive. Enter a custom ingredient name in the search bar or select any bio-active element on the left board to run the analysis.
                          </p>
                        </div>

                        <div className="border border-zinc-900/80 bg-zinc-950/30 p-3 rounded-lg flex items-center gap-2 max-w-xs text-left">
                          <Zap className="w-4 h-4 text-orange-400 flex-shrink-0" />
                          <span className="text-[10px] font-mono text-zinc-500 leading-tight">
                            Analyses incorporate lipid oxidation potentials, glycemic stress indicators, and prebiotic microbiome fuel ratings.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left column: Evidence Intake (Controls / Selectors) */}
            <section id="evidence_intake" className="lg:col-span-12 xl:col-span-5 bg-zinc-900/60 rounded-xl p-5 space-y-6">

              {/* Visual Evidence Drag & Drop frame */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-mono text-zinc-400 uppercase tracking-wider">
                    Intake Food Photo:
                  </label>
                  {(previewUrl || useCamera) && (
                    <button
                      onClick={() => {
                        setPreviewUrl("");
                        setImageFile(null);
                        stopCamera();
                        setIsHomeCooked(false);
                        setRestaurantTags([]);
                        setHomeCookedTags([]);
                        setBiometricTags([]);
                        setAdditionalNotes("");
                      }}
                      className="text-[11px] text-rose-400 hover:text-rose-300 font-mono flex items-center gap-1"
                    >
                      <X className="w-3" /> Reset Plate
                    </button>
                  )}
                </div>

                {useCamera ? (
                  <div className="relative rounded-lg overflow-hidden border border-zinc-800 bg-black aspect-video flex flex-col justify-between">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover"
                    ></video>
                    <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex gap-2 justify-center">
                      <button
                        onClick={captureSnapshot}
                        className="bg-rose-600 hover:bg-rose-500 text-white text-xs px-4 py-2 rounded-lg font-sans flex items-center gap-2 font-bold"
                      >
                        <Camera className="w-4" /> Snapshot
                      </button>
                      <button
                        onClick={stopCamera}
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs px-3 py-2 rounded-lg font-sans"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : previewUrl ? (
                  <div className="relative rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 aspect-video flex items-center justify-center">
                    <img 
                      src={previewUrl} 
                      alt="Evidence preview" 
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Neon scanning animation effect while loading */}
                    {loading && (
                      <div className="absolute inset-0 bg-red-600/10 pointer-events-none flex flex-col justify-between overflow-hidden">
                        <div className="w-full h-1 bg-rose-500 shadow-[0_0_15px_#ef4444] animate-scan"></div>
                        <div className="bg-black/70 backdrop-blur-xs text-xs p-3 text-center text-rose-400 tracking-wide font-sans">
                          🚨 Analyzing inflammation signatures...
                        </div>
                      </div>
                    )}
                    
                    {!loading && (
                      <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md text-[10px] px-2 py-0.5 rounded text-zinc-400 font-sans border border-zinc-800">
                        Active specimen
                      </div>
                    )}
                  </div>
                ) : (
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-lg p-5 text-center flex flex-col items-center justify-center cursor-pointer transition-all aspect-video ${
                      dragActive 
                        ? "border-rose-500 bg-rose-550/5 text-zinc-200" 
                        : "border-zinc-800 bg-zinc-950/40 text-zinc-400 hover:border-zinc-700 hover:text-white"
                    }`}
                  >
                    <div className="h-10 w-10 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-300 mb-3">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-semibold text-zinc-350 font-sans">
                      Drag and drop food photo or <span className="text-rose-400 underline animate-pulse">browse</span>
                    </p>
                    <p className="text-[10px] text-zinc-500 font-sans mt-1">
                      Supports JPEG, PNG, WEBP
                    </p>

                    <div className="flex gap-2.5 mt-4">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          startCamera();
                        }}
                        className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded text-[11px] font-sans flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
                      >
                        <Camera className="w-3.5" /> Use live camera
                      </button>
                    </div>
                  </div>
                )}

                {/* Hidden native input */}
                <input 
                  ref={fileInputRef}
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleFileChange}
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>

              {/* Interactive Cooking Fat Toggle */}
              <div className="bg-zinc-950/60 p-4 rounded-lg border border-zinc-850 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-zinc-200 block font-sans">
                    Cooking context check:
                  </label>
                  <span className="text-[10px] text-zinc-400 font-sans block mt-0.5">
                    Where was this plate prepared? Proper scoring parameters will adjust automatically.
                  </span>
                </div>

                {/* Segmented capsule control (Cal AI layout) */}
                <div className="grid grid-cols-2 bg-zinc-950 border border-zinc-900 p-1 rounded-lg w-full">
                  <button
                    type="button"
                    onClick={() => setIsHomeCooked(false)}
                    className={`py-2 text-xs font-black tracking-wide font-sans rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      !isHomeCooked
                        ? "bg-zinc-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                        : "text-zinc-500 hover:text-zinc-350"
                    }`}
                  >
                    <span>🏬 Restaurant</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsHomeCooked(true)}
                    className={`py-2 text-xs font-black tracking-wide font-sans rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      isHomeCooked
                        ? "bg-zinc-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
                        : "text-zinc-500 hover:text-zinc-350"
                    }`}
                  >
                    <span>🏠 Home Cooked</span>
                  </button>
                </div>

                {isHomeCooked ? (
                  <div className="space-y-3.5 transition-all duration-300 ease-in-out">
                    {/* Dynamic Tag Pool Section - Border removed for clean organic UI */}
                    <div className="space-y-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-bold text-zinc-300 font-sans">
                          Any hidden characteristics? (Tap to toggle)
                        </span>
                      </div>

                      {/* Tag Pool */}
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {[
                          { label: "Clean Fats 🫒", icon: "" },
                          { label: "Seed Oil ⚠️", icon: "" },
                          { label: "Leftovers 🍱", icon: "" },
                          { label: "Canned / Processed 🥫", icon: "" },
                          { label: "Deep Fried 🍳", icon: "" }
                        ].map((tagObj) => {
                          const tag = tagObj.label;
                          const isSelected = homeCookedTags.includes(tag);
                          
                          let activeStyle = "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.1)]";
                          if (tag === "Seed Oil ⚠️" || tag === "Deep Fried 🍳" || tag === "Leftovers 🍱" || tag === "Canned / Processed 🥫") {
                            activeStyle = "bg-rose-500/10 border-rose-500/40 text-rose-300 shadow-[0_0_8px_rgba(239,68,68,0.1)]";
                          }

                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleHomeCookedTag(tag)}
                              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold font-sans border transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? activeStyle
                                  : "bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-750 hover:text-zinc-200"
                              }`}
                            >
                              {tagObj.icon && <span className="text-xs">{tagObj.icon}</span>}
                              <span>{tag}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="space-y-3.5 transition-all duration-300 ease-in-out">
                    {/* Dynamic Tag Pool Section - Border removed for clean organic UI */}
                    <div className="space-y-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-bold text-zinc-300 font-sans">
                          Any hidden characteristics? (Tap to toggle)
                        </span>
                      </div>

                      {/* Tag Pool */}
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        {[
                          { label: "Seed Oil", icon: "⚠️" },
                          { label: "Seed Oil Free 🌿", icon: "" },
                          { label: "Deep Fried 🍳", icon: "" },
                          { label: "Polyphenol Rich 🌿", icon: "" }
                        ].map((tagObj) => {
                          const tag = tagObj.label;
                          const isSelected = restaurantTags.includes(tag);
                          
                          let activeStyle = "bg-rose-500/10 border-rose-500/40 text-rose-300 shadow-[0_0_8px_rgba(239,68,68,0.1)]";
                          if (tag.includes("Free") || tag.includes("Rich")) {
                            activeStyle = "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.1)]";
                          }

                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleRestaurantTag(tag)}
                              className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold font-sans border transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? activeStyle
                                  : "bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-750 hover:text-zinc-200"
                              }`}
                            >
                              {tagObj.icon && <span className="text-xs">{tagObj.icon}</span>}
                              <span>{tag}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* User Context Area with Biometric Quick-toggle Pills */}
              <div className="space-y-3.5 pt-1">
                <div className="space-y-2">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-bold text-zinc-300 font-sans">
                      Any current physical states? (Tap to toggle)
                    </span>
                    <span className="text-[10px] text-zinc-500 font-sans">
                      Choose physical contexts to immediately refine functional scoring.
                    </span>
                  </div>

                  {/* Biometric Tag Pool */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {[
                      { label: "Post-Workout 💪", activeStyle: "bg-amber-500/10 border-amber-500/40 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.15)]" },
                      { label: "Sleep Deprived 😴", activeStyle: "bg-rose-500/10 border-rose-500/40 text-rose-300 shadow-[0_0_8px_rgba(239,68,68,0.15)]" },
                      { label: "Late Night 🌙", activeStyle: "bg-indigo-500/10 border-indigo-500/40 text-indigo-300 shadow-[0_0_8px_rgba(99,102,241,0.15)]" },
                      { label: "Gut Sensitive 🧘", activeStyle: "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.15)]" },
                      { label: "Anxious/High Stress 🧠", activeStyle: "bg-cyan-500/10 border-cyan-500/40 text-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.15)]" }
                    ].map((pill) => {
                      const tag = pill.label;
                      const isSelected = biometricTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleBiometricTag(tag)}
                          className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold font-sans border transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                            isSelected
                              ? pill.activeStyle
                              : "bg-zinc-950 border-zinc-850 text-zinc-400 hover:border-zinc-750 hover:text-zinc-200"
                          }`}
                        >
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-sans text-zinc-400 tracking-wide font-semibold">
                    Specific Ingredients (Optional):
                  </label>
                  <textarea
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="e.g. grass-fed steak, pasture eggs, turmeric, kimchi..."
                    className="w-full text-xs bg-zinc-950 text-zinc-200 border border-zinc-850 rounded-lg p-2.5 focus:border-rose-500 focus:outline-hidden min-h-[64px] font-sans"
                  />
                </div>
              </div>

              {/* Preconfigured meal templates placed right above the action trigger button */}
              <div className="bg-zinc-950/45 border border-zinc-900/60 p-3 rounded-lg space-y-2">
                <span className="block text-[10px] font-mono text-zinc-500 uppercase tracking-wider font-semibold">
                  ⚡ Preconfigured Meal Templates:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PRESETS.map((preset) => {
                    let shortName = "Meal";
                    if (preset.id === "preset_fried_chicken") shortName = "Fried Chicken";
                    else if (preset.id === "preset_salmon_salad") shortName = "Salad";
                    else if (preset.id === "preset_grilled_salmon") shortName = "Salmon";

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => selectPreset(preset)}
                        className="px-2 py-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-750 transition-all flex items-center gap-1.5 cursor-pointer group active:scale-95 rounded-md text-[10px] text-zinc-400 hover:text-zinc-200 font-sans font-semibold"
                        title={preset.name_en}
                      >
                        <span className="text-xs group-hover:scale-105 transition-transform">{preset.emoji}</span>
                        <span>{shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Execution Button */}
              <button
                onClick={runAnalysis}
                disabled={loading}
                className={`w-full py-3.5 rounded-lg border font-sans font-bold tracking-wide text-xs transition-all relative overflow-hidden flex items-center justify-center gap-2 ${
                  loading 
                    ? "bg-zinc-800 border-zinc-700 text-zinc-500 cursor-not-allowed" 
                    : "bg-rose-600 hover:bg-rose-500 border-rose-500 text-white hover:shadow-[0_0_20px_rgba(220,38,38,0.25)]"
                }`}
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-rose-500" />
                    <span>Running bio-analysis...</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4 animate-pulse text-yellow-300" />
                    <span>Inspect this plate now 🚨</span>
                  </>
                )}
              </button>

              {error && (
                <div className="bg-rose-950/20 border border-rose-800/35 rounded-lg p-3 text-xs text-rose-400 font-sans flex items-start gap-2.5">
                  <AlertTriangle className="w-4.5 h-4.5 flex-shrink-0 mt-0.5 text-rose-500" />
                  <div>
                    <span className="font-bold block text-rose-300 mb-0.5">系統提示 / Audit Alert:</span>
                    {error}
                  </div>
                </div>
              )}

            </section>

            {/* Right column: Verdict Room / Security Report */}
            <section id="verdict_room" className="lg:col-span-12 xl:col-span-7 space-y-6">
              
              {/* Navigation Controls inside Verdict Room */}
              <div className="grid grid-cols-2 gap-1 bg-zinc-900/40 p-1.5 rounded-lg border border-zinc-850/50">
                <button
                  onClick={() => {
                    setActiveTab("verdict");
                  }}
                  className={`py-2.5 text-xs font-sans font-semibold tracking-wide rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === "verdict"
                      ? "bg-zinc-800 text-white border border-zinc-700"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <FileText className="w-4 h-4 text-rose-500" /> Bio-verdict
                </button>
                <button
                  onClick={() => {
                    setActiveTab("knowledge");
                  }}
                  className={`py-2.5 text-xs font-sans font-semibold tracking-wide rounded-md transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    activeTab === "knowledge"
                      ? "bg-zinc-800 text-white border border-zinc-700"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <HelpCircle className="w-4 h-4 text-indigo-400" /> Ledger
                </button>
              </div>

              {activeTab === "verdict" && (
                <div className="bg-zinc-900/60 rounded-xl p-5 min-h-[450px] relative overflow-hidden flex flex-col justify-between">
                  
                  {!verdict && !loading && (
                    <div className="my-auto text-center max-w-sm mx-auto py-12 space-y-4">
                      <div className="h-16 w-16 mx-auto rounded-full bg-zinc-950 border border-zinc-850 flex items-center justify-center text-zinc-500">
                        <Flame className="w-8 h-8 animate-pulse text-zinc-650" />
                      </div>
                      <div>
                        <h4 className="text-zinc-350 font-bold font-sans">Evidence report pending</h4>
                        <p className="text-xs text-zinc-550 font-sans mt-1">
                          Mount plate evidence from the left panel. Take a picture, load standard presets, or drop a snapshot to start.
                        </p>
                      </div>
                    </div>
                  )}

                  {loading && (
                    <div className="my-auto text-center py-16 space-y-5">
                      <div className="relative inline-block">
                        <div className="h-14 w-14 rounded-full border-2 border-zinc-800 border-t-rose-500 animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center text-rose-500">
                          <Flame className="w-5 h-5 animate-pulse" />
                        </div>
                      </div>
                      <div>
                        <h4 className="text-white font-sans text-sm font-semibold tracking-wide">Decoding micronutrient profiles...</h4>
                        <p className="text-xs text-zinc-550 font-sans mt-1.5 max-w-xs mx-auto">
                          Assessing lipid peroxidation risks, Advanced Glycation End-products (AGEs), and gut lining integrity...
                        </p>
                      </div>
                    </div>
                  )}

                  {verdict && !loading && (
                    <ActiveVerdictView
                      verdict={verdict}
                      additionalNotes={additionalNotes}
                      activeSkills={activeSkills}
                      onReset={() => {
                        setVerdict(null);
                        setPreviewUrl("");
                        setImageFile(null);
                        setError(null);
                        setAdditionalNotes("");
                        setBiometricTags([]);
                        setIsHomeCooked(false);
                        setRestaurantTags([]);
                        setHomeCookedTags([]);
                      }}
                    />
                  )}

                </div>
              )}

              {activeTab === "knowledge" && (
                /* Anti-inflammatory Knowledge Base view */
                <div className="bg-zinc-900/60 rounded-xl p-5 space-y-6">
                  <div className="border-b border-zinc-800 pb-3">
                    <h3 className="text-sm font-semibold tracking-wide text-white font-sans flex items-center gap-2">
                      🛡️ Forensic anti-aging guide
                    </h3>
                    <p className="text-xs text-zinc-400 font-sans mt-0.5">
                      How functional medicine decodes food toxins to expand human lifespan.
                    </p>
                  </div>

                  {/* Grid of details */}
                  <div className="space-y-4">
                    
                    {verdict && verdict.forensic_insights && verdict.forensic_insights.length > 0 ? (
                      verdict.forensic_insights.map((insight, idx) => (
                        <div key={idx} className="p-4 bg-zinc-950 rounded-lg border border-zinc-850 hover:border-zinc-800 transition-colors">
                          <h4 className="text-xs font-sans text-orange-400 font-bold flex items-center gap-2 mb-1.5 uppercase">
                            <span className="text-orange-500">◆</span> {insight.title}
                          </h4>
                          <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                            {insight.description}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center p-8 bg-zinc-950 rounded-lg border border-zinc-850 text-zinc-400 font-sans space-y-2">
                        <Info className="w-8 h-8 text-rose-500 mx-auto" />
                        <p className="text-xs font-semibold text-zinc-200">No active meal case scan found</p>
                        <p className="text-[11px] text-zinc-550">
                          Scan your meal plate in the active inspection room to generate dynamic clinical anti-aging/inflammatory chemical insights matching your exact culinary ingredients!
                        </p>
                      </div>
                    )}

                    <div className="bg-indigo-950/15 border border-indigo-900/30 p-4 rounded-lg flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-zinc-200 block mb-0.5">Approved anti-inflammatory cooking allies:</span>
                        <span className="text-xs text-zinc-400 font-sans block leading-relaxed font-normal">
                          Extra virgin cold-pressed olive oil, cold-pressed avocado oil, organic grass-fed butter, pasture ghee, wild-caught fatty cold-water salmon, wild berries, cruciferous vegetables, fresh herbs, and green tea.
                        </span>
                      </div>
                    </div>

                  </div>

                  <div className="text-center pt-2">
                    <button
                      onClick={() => setActiveTab("verdict")}
                      className="text-xs bg-zinc-850 hover:bg-zinc-800 py-2 px-4 rounded border border-zinc-800 text-zinc-350 font-sans transition-all cursor-pointer font-semibold"
                    >
                      Return to Active Inspection Room
                    </button>
                  </div>

                </div>
              )}

            </section>

          </div>
        )}
      </main>

      <footer className="border-t border-zinc-900 bg-zinc-950/60 p-5 mt-8 text-center text-xs font-sans text-zinc-500 space-y-2">
        <div>
          <span>InflameCop • Under absolute surveillance. No calories counted. Protectors of mitochondria.</span>
        </div>
        <div className="text-[10px] text-zinc-600 max-w-lg mx-auto">
          Disclaimer: Evaluated findings do not constitute medical advice. Chronically high inflammation indicators of 0-100 are generated live via server-side Gemini models assessing food visuals.
        </div>
      </footer>

    </div>
  );
}
