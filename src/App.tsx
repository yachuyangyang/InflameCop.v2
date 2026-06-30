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
  HelpCircle
} from "lucide-react";
import { InflameVerdict } from "./types";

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
  const [error, setError] = useState<string | null>(null);
  const [liveUtcTime, setLiveUtcTime] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"verdict" | "knowledge" | "history" | "trend">("verdict");
  const [dragActive, setDragActive] = useState<boolean>(false);

  // MCP, History and Trend States
  const [history, setHistory] = useState<any[]>([]);
  const [trendData, setTrendData] = useState<any | null>(null);
  const [trendLoading, setTrendLoading] = useState<boolean>(false);
  const [trendError, setTrendError] = useState<string | null>(null);
  const [trendDays, setTrendDays] = useState<number>(7);
  
  const [ingredientSearchText, setIngredientSearchText] = useState<string>("");
  const [ingredientResult, setIngredientResult] = useState<any | null>(null);
  const [ingredientLoading, setIngredientLoading] = useState<boolean>(false);
  const [ingredientError, setIngredientError] = useState<string | null>(null);

  // Load history from localStorage on startup
  useEffect(() => {
    const storedHistory = localStorage.getItem("inflamecop_history");
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("inflamecop_history");
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem("inflamecop_history", JSON.stringify(updated));
      return updated;
    });
  };

  const runTrendAgent = async (daysToQuery?: number) => {
    const qDays = daysToQuery !== undefined ? daysToQuery : trendDays;
    setTrendLoading(true);
    setTrendError(null);
    setTrendData(null);
    try {
      // 1. Get filtered user history of scans using MCP tool: get_user_history
      const historyRes = await fetch("/api/mcp/get_user_history", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: history,
          days: qDays,
        }),
      });
      const historyData = await historyRes.json();
      if (!historyRes.ok || !historyData.success) {
        throw new Error(historyData.error || "MCP get_user_history failed.");
      }

      // 2. Feed the filtered history into the MCP analyze_trend tool (Trend Agent)
      const trendRes = await fetch("/api/mcp/analyze_trend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: historyData.history,
        }),
      });
      const trendResult = await trendRes.json();
      if (!trendRes.ok || !trendResult.success) {
        throw new Error(trendResult.error || "MCP analyze_trend failed.");
      }

      setTrendData(trendResult);
    } catch (err: any) {
      console.error("Trend Agent error:", err);
      setTrendError(err.message || "Trend Agent encountered an error executing MCP tools.");
    } finally {
      setTrendLoading(false);
    }
  };

  // Automated Trend Agent triggering on interval switch or tab change
  useEffect(() => {
    if (activeTab === "trend" && history.length > 0) {
      runTrendAgent(trendDays);
    }
  }, [trendDays, activeTab, history.length]);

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
      // Split header from base64 content
      const commaIndex = previewUrl.indexOf(",");
      if (commaIndex === -1) {
        throw new Error("Invalid image source format.");
      }
      
      const mimeTypeMatch = previewUrl.match(/^data:([^;]+);/);
      let mimeType = "image/jpeg";
      if (mimeTypeMatch && mimeTypeMatch[1]) {
        mimeType = mimeTypeMatch[1];
      }
      
      const base64Data = previewUrl.substring(commaIndex + 1);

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
        verdict: data.verdict
      };

      setHistory(prev => {
        const updated = [newHistoryItem, ...prev];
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
      
      {/* Dynamic Header & Guard line */}
      <header className="border-b border-zinc-850 bg-zinc-950/90 backdrop-blur-md sticky top-0 z-40 px-4 py-4.5 transition-all text-center">
        <div className="max-w-4xl mx-auto flex flex-col items-center justify-center gap-2">
          
          {/* Identity */}
          <div className="flex flex-col items-center gap-1.5 justify-center">
            <div className="flex items-center gap-2">
              <span className="text-xl">🚨</span>
              <h1 className="text-xl font-bold tracking-tight text-white font-sans">
                InflameCop
              </h1>
              <span className="text-[10px] tracking-wide px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-sans">
                Active
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-sans">
              Anti-aging & functional medicine food audit agent
            </p>
          </div>

        </div>
      </header>



      <main className="flex-grow max-w-7xl mx-auto w-full p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Evidence Intake (Controls / Selectors) */}
        <section id="evidence_intake" className="lg:col-span-12 xl:col-span-5 bg-zinc-900/60 border border-zinc-850 rounded-xl p-5 space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <h3 className="text-sm font-semibold tracking-wide text-zinc-300 font-sans flex items-center gap-2">
              <span className="text-red-500">◆</span> Evidence Repository
            </h3>
            <span className="text-xs text-zinc-500 font-sans">Step 1 of 2</span>
          </div>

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
                    className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded text-[11px] font-sans flex items-center gap-1.5 text-zinc-300 hover:text-white transition-colors"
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
            <div className="grid grid-cols-2 bg-zinc-900 border border-zinc-850 p-1 rounded-lg w-full">
              <button
                type="button"
                onClick={() => setIsHomeCooked(false)}
                className={`py-2 text-xs font-bold font-sans rounded-md transition-all flex items-center justify-center gap-1.5 border ${
                  !isHomeCooked
                    ? "bg-zinc-950 text-white shadow-[0_2px_4px_rgba(0,0,0,0.4)] border-zinc-800"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <span>🏬 Restaurant</span>
              </button>
              <button
                type="button"
                onClick={() => setIsHomeCooked(true)}
                className={`py-2 text-xs font-bold font-sans rounded-md transition-all flex items-center justify-center gap-1.5 border ${
                  isHomeCooked
                    ? "bg-zinc-950 text-white shadow-[0_2px_4px_rgba(0,0,0,0.4)] border-zinc-800"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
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

                {/* Info notice */}
                <div className="bg-emerald-950/20 border border-emerald-800/20 rounded p-2.5 text-xs text-emerald-400 font-sans flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-500" />
                  <div>
                    <span className="font-semibold block">[🏠 Home Cooked Standard]</span>
                    {homeCookedTags.includes("Seed Oil ⚠️")
                      ? "Seed oil presence declared at home. Scoring penalty applied accordingly."
                      : "Evaluated with clean cooking fats (olive oil, butter, avocado/coconut oil)."}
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

                {/* Warning notice */}
                <div className="bg-amber-950/20 border border-amber-900/25 rounded p-2.5 text-xs text-amber-400 font-sans flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-orange-500" />
                  <div>
                    <span className="font-semibold block">[🏪 Restaurant / Diner Standard]</span>
                    {restaurantTags.includes("Seed Oil Free 🌿") 
                      ? "Seed oil free context declared. Evaluation parameters adjusted to credit high-quality fat sources."
                      : "Industrial seed oils (soybean, salad, canola) are assumed. Heavy scoring penalty applied."}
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-1 border-b border-zinc-850 bg-zinc-900/40 p-1.5 rounded-lg">
            <button
              onClick={() => setActiveTab("verdict")}
              className={`py-2 text-[10px] md:text-xs font-sans font-semibold tracking-wide rounded-md transition-all flex items-center justify-center gap-1 ${
                activeTab === "verdict"
                  ? "bg-zinc-800 text-white border border-zinc-700"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-rose-500" /> Bio-verdict
            </button>
            <button
              onClick={() => setActiveTab("knowledge")}
              className={`py-2 text-[10px] md:text-xs font-sans font-semibold tracking-wide rounded-md transition-all flex items-center justify-center gap-1 ${
                activeTab === "knowledge"
                  ? "bg-zinc-800 text-white border border-zinc-700"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-indigo-400" /> Ledger
            </button>
            <button
              onClick={() => setActiveTab("history")}
              className={`py-2 text-[10px] md:text-xs font-sans font-semibold tracking-wide rounded-md transition-all flex items-center justify-center gap-1 ${
                activeTab === "history"
                  ? "bg-zinc-800 text-white border border-zinc-700"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-emerald-400" /> History ({history.length})
            </button>
            <button
              onClick={() => {
                setActiveTab("trend");
              }}
              className={`py-2 text-[10px] md:text-xs font-sans font-semibold tracking-wide rounded-md transition-all flex items-center justify-center gap-1 ${
                activeTab === "trend"
                  ? "bg-zinc-800 text-white border border-zinc-700"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-orange-400 animate-pulse" /> Trends
            </button>
          </div>

          {activeTab === "verdict" && (
            <div className="bg-zinc-900/60 border border-zinc-850 rounded-xl p-5 min-h-[450px] relative overflow-hidden flex flex-col justify-between">
              
              {!verdict && !loading && (
                <div className="my-auto text-center max-w-sm mx-auto py-12 space-y-4">
                  <div className="h-16 w-16 mx-auto rounded-full bg-zinc-950 border border-zinc-850 flex items-center justify-center text-zinc-500">
                    <Flame className="w-8 h-8 animate-pulse text-zinc-650" />
                  </div>
                  <div>
                    <h4 className="text-zinc-350 font-bold font-sans">Evidence report pending</h4>
                    <p className="text-xs text-zinc-500 font-sans mt-1">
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
                    <p className="text-xs text-zinc-500 font-sans mt-1.5 max-w-xs mx-auto">
                      Assessing lipid peroxidation risks, Advanced Glycation End-products (AGEs), and gut lining integrity...
                    </p>
                  </div>
                </div>
              )}

              {verdict && !loading && (() => {
                const isChineseInput = /[\u4e00-\u9fa5]/.test(additionalNotes || "");
                const inflammationScore = 100 - verdict.anti_inflammatory_score;
                return (
                   <div className="space-y-6">
                    
                    {/* Visual Title Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-zinc-950 text-zinc-400 px-2.5 py-0.5 rounded border border-zinc-850 font-sans">
                            Identified food
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold border font-sans ${getStatusColor(verdict.inflammation_status)}`}>
                            {verdict.inflammation_status === "Anti-inflammatory" ? "Cooling" : verdict.inflammation_status === "Neutral" ? "Neutral" : "Inflammatory"}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold font-sans text-white mt-1.5">
                          {isChineseInput ? verdict.food_name_zh : verdict.food_name_en}
                        </h3>
                        {isChineseInput && (
                          <p className="text-xs text-zinc-400 font-sans">{verdict.food_name_en}</p>
                        )}
                      </div>

                      {/* Detected Context plate indicator */}
                      <div className="text-right text-xs font-sans">
                        <span className="text-zinc-500 block">Cooking context</span>
                        <span className={`font-bold transition-colors ${
                          verdict.context_detected.includes("Home") ? "text-emerald-400" : "text-amber-400"
                        }`}>
                          {verdict.context_detected.includes("Home") ? "🏠 Home cooked" : "🏪 Commercial oil suspected"}
                        </span>
                      </div>
                    </div>

                    {/* Primary Score Dial */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                      
                      <div className="md:col-span-5 flex flex-col items-center justify-center text-center p-4 rounded-xl bg-zinc-950/80 border border-zinc-850">
                        <span className="text-[11px] font-sans text-zinc-450 font-semibold block mb-2">
                          發炎分數 (Inflammation Score)
                        </span>
                        <div className={`relative h-24 w-24 flex items-center justify-center rounded-full border-4 border-zinc-900 ${getScoreBg(inflammationScore)}`}>
                          <div className="text-center">
                            <span className="text-3xl font-extrabold font-sans text-white">
                              {inflammationScore}
                            </span>
                            <span className="text-zinc-500 text-xs block font-sans">/100</span>
                          </div>
                        </div>
                        <span className="text-xs font-semibold text-zinc-300 mt-2.5 font-sans">
                          {inflammationScore <= 25 ? "☘️ 低發炎範疇" : inflammationScore <= 55 ? "⚡ 中度發炎警告" : "⛔ 高發炎警報"}
                        </span>
                      </div>

                      {/* Officer Summary Callout */}
                      <div className="md:col-span-7 space-y-3.5">
                        <div className="bg-orange-500/5 hover:bg-orange-500/10 transition-colors border border-orange-500/20 rounded-lg p-4 relative">
                          <div className="absolute top-2.5 right-2 aistudio-badge bg-rose-500/15 border border-rose-500/30 rounded text-[9px] font-sans px-2 py-0.5 text-rose-400 uppercase tracking-widest font-semibold">
                            Verdict Case File
                          </div>
                          <h4 className="text-orange-400 font-sans text-xs uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1">
                            🚨 {isChineseInput ? "發炎偵查報告" : "Forensic verdict report"}
                          </h4>
                          <p className="text-xs text-zinc-200 leading-relaxed font-sans">
                            {isChineseInput ? verdict.police_verdict_zh : verdict.police_verdict_en}
                          </p>
                        </div>

                        {isChineseInput && (
                          <div className="bg-zinc-950/60 border border-zinc-850 p-3 rounded-lg text-xs">
                            <h4 className="text-zinc-400 font-sans text-[10px] uppercase font-bold tracking-wider mb-1">
                              English analysis translation
                            </h4>
                            <p className="text-zinc-450 leading-relaxed">
                              {verdict.police_verdict_en}
                            </p>
                          </div>
                        )}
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
                            {isChineseInput ? "偵測到的生化因子 (繁體中文)" : "Key detected biomarkers"}
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {(isChineseInput ? verdict.key_nutrients_detected_zh : verdict.key_nutrients_detected_en).map((item, i) => {
                              const isPro = item.includes("劣質") || item.includes("氧化") || item.includes("高") || item.includes("AGEs") || item.includes("Omega-6") || item.toLowerCase().includes("omega-6") || item.toLowerCase().includes("oxidized") || item.toLowerCase().includes("high") || item.toLowerCase().includes("sugar") || item.toLowerCase().includes("glycation");
                              return (
                                <span 
                                  key={i} 
                                  className={`text-[11px] px-2.5 py-1 rounded font-sans flex items-center gap-1.5 ${
                                    isPro 
                                      ? "bg-red-950/40 text-red-350 border border-red-900/40" 
                                      : "bg-emerald-950/40 text-emerald-300 border border-emerald-900/30"
                                  }`}
                                >
                                  <span className="text-[10px]">
                                    {isPro ? "⚡" : "✓"}
                                  </span>
                                  {item}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Safe Advice Badge footer */}
                    <div className="bg-zinc-950 border border-zinc-850 p-3.5 rounded-lg text-xs leading-relaxed flex items-start gap-3">
                      <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                      <p className="text-zinc-400 font-sans">
                        <strong>Functional medicine note:</strong> Cooking temperature, food synergy, and oil choice govern gut mucosal health. Clean meals protect against skin aging and preserve cellular mitochondria. Refuse low-cost canola or soybean salad oils when eating out.
                      </p>
                    </div>

                  </div>
                );
              })()}

              {/* Action reset state */}
              {verdict && !loading && (
                <div className="border-t border-zinc-850 mt-5 pt-3.5 flex justify-end">
                  <button
                    onClick={() => {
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
                    className="text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-300 px-4 py-2 border border-zinc-805 rounded font-sans flex items-center gap-1.5 hover:text-white transition-all"
                  >
                    Clear plate and scan again <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

            </div>
          )}

          {activeTab === "knowledge" && (
            /* Anti-inflammatory Knowledge Base view */
            <div className="bg-zinc-900/60 border border-zinc-850 rounded-xl p-5 space-y-6">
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
                    <p className="text-[11px] text-zinc-500">
                      Scan your meal plate in the active inspection room to generate dynamic clinical anti-aging/inflammatory chemical insights matching your exact culinary ingredients!
                    </p>
                  </div>
                )}

                <div className="bg-indigo-950/15 border border-indigo-900/30 p-4 rounded-lg flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs font-bold text-zinc-200 block mb-0.5">Approved anti-inflammatory cooking allies:</span>
                    <span className="text-xs text-zinc-400 font-sans block leading-relaxed">
                      Extra virgin cold-pressed olive oil, cold-pressed avocado oil, organic grass-fed butter, pasture ghee, wild-caught fatty cold-water salmon, wild berries, cruciferous vegetables, fresh herbs, and green tea.
                    </span>
                  </div>
                </div>

              </div>

              <div className="text-center pt-2">
                <button
                  onClick={() => setActiveTab("verdict")}
                  className="text-xs bg-zinc-850 hover:bg-zinc-800 py-2 px-4 rounded border border-zinc-800 text-zinc-350 font-sans transition-all"
                >
                  Return to Active Inspection Room
                </button>
              </div>

            </div>
          )}

          {activeTab === "history" && (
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
                    onClick={clearHistory}
                    className="text-xs text-rose-400 hover:text-rose-300 bg-rose-950/20 hover:bg-rose-950/35 py-1.5 px-3 rounded border border-rose-900/40 font-sans transition-colors"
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
                        onClick={() => {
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
                              {v.food_name_en || v.food_name_zh} {v.food_name_en && v.food_name_zh && <span className="text-zinc-500 font-normal font-sans text-[10px]">({v.food_name_zh})</span>}
                            </h4>
                            <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                              {new Date(item.timestamp).toLocaleString("en-US")} | {v.context_detected === "Home-Cooked" ? "🏠 Home-Cooked" : "🏪 Restaurant"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 flex-shrink-0">
                          <div className="text-right">
                            <span className="text-[10px] text-zinc-500 font-sans block">Inflame Score</span>
                            <span className={`text-xs font-bold font-mono ${
                              inflammationScore >= 56 ? "text-rose-400" : inflammationScore >= 21 ? "text-orange-400" : "text-emerald-400"
                            }`}>
                              {inflammationScore} / 100
                            </span>
                          </div>
                          
                          <button
                            onClick={(e) => deleteHistoryItem(item.id, e)}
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
          )}

          {activeTab === "trend" && (
            <div className="bg-zinc-900/60 border border-zinc-850 rounded-xl p-5 min-h-[450px] space-y-6">
              
              <div className="space-y-4 border-b border-zinc-800/60 pb-5">
                <div className="text-[10px] uppercase font-sans text-zinc-500 font-bold tracking-wider">
                  Select Observation Interval
                </div>
                
                {/* Interval selection pills */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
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
                        disabled={trendLoading || history.length === 0}
                        className={`py-2.5 px-3 rounded-lg text-xs font-sans font-bold border transition-all duration-300 flex flex-col items-center justify-center gap-1 ${
                          history.length === 0
                            ? "bg-zinc-950 border-zinc-850 text-zinc-600 cursor-not-allowed opacity-50"
                            : isActive
                            ? "bg-orange-950/20 text-orange-400 border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.15)] ring-1 ring-orange-500/30"
                            : "bg-zinc-950/80 border-zinc-850 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 cursor-pointer"
                        }`}
                      >
                        <span>{range.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Interval Description with quiet styling */}
                <div className="text-xs text-zinc-500 font-sans flex items-start gap-1.5 pl-1 pt-1">
                  <span className="text-zinc-600 mt-0.5">p.s.</span>
                  <div className="text-zinc-400">
                    <span>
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

              {trendLoading && (
                <div className="py-16 text-center space-y-4">
                  <div className="h-10 w-10 border-2 border-zinc-800 border-t-orange-500 rounded-full animate-spin mx-auto flex items-center justify-center text-orange-500">
                    <Flame className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="space-y-1 text-center font-mono text-[10px] text-orange-400">
                    <p className="animate-pulse">CALLING MCP TOOL: get_user_history...</p>
                    <p className="delay-100 animate-pulse">CALLING MCP TOOL: analyze_trend...</p>
                    <p className="delay-200 animate-pulse">RUNNING INFLAMECOP NEURAL AUDITOR ENGINE...</p>
                  </div>
                </div>
              )}

              {trendError && (
                <div className="bg-rose-950/20 border border-rose-900/40 p-4 rounded-lg flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-rose-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs font-bold text-rose-300 block">Agent Execution Error:</span>
                    <p className="text-xs text-rose-400 mt-1">{trendError}</p>
                  </div>
                </div>
              )}

              {!trendLoading && !trendError && history.length === 0 && (
                <div className="text-center py-16 text-zinc-500 font-sans space-y-3">
                  <Info className="w-10 h-10 text-zinc-650 mx-auto" />
                  <p className="text-xs font-semibold text-zinc-300">Insufficient Historical Scan Data</p>
                  <p className="text-[11px] text-zinc-550 max-w-sm mx-auto">
                    The Trend Agent requires at least one local scan record to run its analysis. Perform a few scans from the Left Control Panel, then launch the Trend Agent to generate your customized cellular stress charts and report dossier.
                  </p>
                </div>
              )}

              {!trendLoading && !trendError && trendData && (
                <div className="space-y-6">
                  
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    
                    {/* Left side (cols 1-2): Oxidative Risk & Average Score */}
                    <div className="md:col-span-2 bg-zinc-950 border border-zinc-850 rounded-lg p-4 flex flex-col justify-between space-y-4 hover:border-zinc-800 transition-colors">
                      <div className="space-y-3">
                        <div className="text-[10px] font-sans text-zinc-500 uppercase font-bold tracking-wider">
                          Oxidative Stress Risk
                        </div>
                        <div>
                          <span className={`px-2.5 py-1 rounded-md text-[10px] font-black inline-flex items-center gap-1.5 ${
                            trendData.risk_level === 'High' 
                              ? 'bg-rose-950/40 text-rose-400 border border-rose-900/50' 
                              : trendData.risk_level === 'Medium' 
                              ? 'bg-orange-950/40 text-orange-400 border border-orange-900/50' 
                              : 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50'
                          }`}>
                            {trendData.risk_level === 'High' ? '🔥 HIGH RISK' : trendData.risk_level === 'Medium' ? '⚠️ MEDIUM RISK' : '🛡️ LOW RISK'}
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
                            (100 - trendData.avg_score) >= 56 ? "text-rose-400" : (100 - trendData.avg_score) >= 30 ? "text-orange-400" : "text-emerald-400"
                          }`}>
                            {100 - trendData.avg_score}
                          </span>
                          <span className="text-sm text-zinc-550 font-normal">/ 100</span>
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
                            trendData.risk_level === 'High' ? 'bg-rose-500' : trendData.risk_level === 'Medium' ? 'bg-orange-500' : 'bg-emerald-500'
                          } animate-pulse`} />
                          Overall Verdict
                        </div>
                        
                        <div className="text-xs font-normal text-zinc-200 leading-relaxed font-sans pr-2">
                          {parseVerdictText(trendData.overall_verdict, trendData.risk_level)}
                        </div>
                      </div>

                      <div className="text-[10px] text-zinc-550 pt-3 border-t border-zinc-900 mt-4">
                        Inferred intelligently across last {history.length} scans
                      </div>
                    </div>

                  </div>

                  <div className="bg-zinc-950 border border-zinc-850 rounded-lg p-4 space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200 tracking-wide font-sans">
                        📈 Inflammation Trajectory Chart
                      </h4>
                      <p className="text-[10px] text-zinc-500 font-sans mt-0.5">
                        Visualizes the stress score trajectory of your scanned meals (lower numbers are highly optimal, indicating superior anti-aging status)
                      </p>
                    </div>

                    <div className="h-44 w-full">
                      {(() => {
                        const chartData = [...history].reverse();
                        const width = 500;
                        const height = 140;
                        const paddingX = 40;
                        const paddingY = 20;

                        if (chartData.length < 1) return null;

                        const points = chartData.map((item, index) => {
                          const v = item.verdict;
                          const score = v ? (100 - v.anti_inflammatory_score) : 50;
                          const x = paddingX + (index * (width - paddingX * 2)) / (chartData.length === 1 ? 1 : chartData.length - 1);
                          const y = height - paddingY - (score * (height - paddingY * 2)) / 100;
                          return { x, y, score, name: v ? (v.food_name_en || v.food_name_zh) : "Unknown" };
                        });

                        let d = "";
                        points.forEach((p, idx) => {
                          if (idx === 0) d += `M ${p.x} ${p.y}`;
                          else d += ` L ${p.x} ${p.y}`;
                        });

                        return (
                          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
                            <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#1f2937" strokeDasharray="3,3" />
                            <line x1={paddingX} y1={(height) / 2} x2={width - paddingX} y2={(height) / 2} stroke="#1f2937" strokeDasharray="3,3" />
                            <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#374151" />

                            <text x={paddingX - 10} y={paddingY + 4} fill="#6b7280" fontSize="8" textAnchor="end" className="font-mono">100</text>
                            <text x={paddingX - 10} y={(height) / 2 + 3} fill="#6b7280" fontSize="8" textAnchor="end" className="font-mono">50</text>
                            <text x={paddingX - 10} y={height - paddingY + 3} fill="#6b7280" fontSize="8" textAnchor="end" className="font-mono">0</text>

                            {points.length > 1 && (
                              <path
                                d={d}
                                fill="none"
                                stroke="url(#line-grad)"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            )}

                            {points.map((p, idx) => (
                              <g key={idx} className="group cursor-pointer">
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="4"
                                  fill={p.score >= 56 ? "#f87171" : p.score >= 21 ? "#fb923c" : "#34d399"}
                                  stroke="#09090b"
                                  strokeWidth="1.5"
                                />
                                <circle
                                  cx={p.x}
                                  cy={p.y}
                                  r="8"
                                  fill="transparent"
                                  className="hover:fill-zinc-400/20 transition-all"
                                />
                                <title>{`${p.name}: ${p.score} pts`}</title>
                              </g>
                            ))}

                            {points.map((p, idx) => {
                              const item = chartData[idx];
                              const dObj = new Date(item.timestamp);
                              const dateStr = `${dObj.getMonth() + 1}/${dObj.getDate()}`;
                              return (
                                <text
                                  key={idx}
                                  x={p.x}
                                  y={height - 4}
                                  fill="#9ca3af"
                                  fontSize="7"
                                  textAnchor="middle"
                                  className="font-mono"
                                >
                                  {dateStr}
                                </text>
                              );
                            })}

                            <defs>
                              <linearGradient id="line-grad" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#f43f5e" />
                                <stop offset="50%" stopColor="#fb923c" />
                                <stop offset="100%" stopColor="#10b981" />
                              </linearGradient>
                            </defs>
                          </svg>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    
                    <div className="p-3.5 bg-zinc-950 rounded-lg border border-zinc-850">
                      <span className="text-[10px] text-zinc-500 font-semibold block uppercase">
                        🛡️ Detected Inflammation Neutralizers
                      </span>
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {trendData.top_anti_inflammatory_foods && trendData.top_anti_inflammatory_foods.length > 0 ? (
                          trendData.top_anti_inflammatory_foods.map((food: string, i: number) => (
                            <span key={i} className="px-2 py-1 rounded-md text-xs font-medium bg-emerald-950/40 border border-emerald-900/40 text-emerald-400">
                              🌱 {food}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-zinc-550 italic">No notable anti-inflammatory foods detected in recent scans. Incorporate EVOO, blueberries, or okra.</span>
                        )}
                      </div>
                    </div>

                    <div className="p-3.5 bg-zinc-950 rounded-lg border border-zinc-850">
                      <span className="text-[10px] text-zinc-500 font-semibold block uppercase">
                        🔥 High-Risk Inflammatory Triggers
                      </span>
                      <div className="flex flex-wrap gap-2 mt-2.5">
                        {trendData.top_pro_inflammatory_foods && trendData.top_pro_inflammatory_foods.length > 0 ? (
                          trendData.top_pro_inflammatory_foods.map((food: string, i: number) => (
                            <span key={i} className="px-2 py-1 rounded-md text-xs font-medium bg-rose-950/40 border border-rose-900/40 text-rose-400">
                              ⚠️ {food}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-zinc-550 italic">Excellent! No major pro-inflammatory trigger foods detected.</span>
                        )}
                      </div>
                    </div>

                  </div>

                  <div className="bg-zinc-950/80 border border-zinc-850 p-5 rounded-lg space-y-4">
                    <div className="flex items-center gap-2 border-b border-zinc-850 pb-2.5">
                      <FileText className="w-4 h-4 text-orange-400" />
                      <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wide">
                        Report Dossier • Elite Analytics Synthesis
                      </h4>
                    </div>
                    <MarkdownViewer text={trendData.analysis_markdown} />
                  </div>

                </div>
              )}

              <div className="bg-zinc-950 border border-zinc-850 rounded-lg p-4 space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-zinc-200 tracking-wide font-sans flex items-center gap-1.5">
                    🔍 Interactive Ingredient Database • MCP Inspector
                  </h4>
                  <p className="text-[10px] text-zinc-500 font-sans mt-0.5">
                    Enter any ingredient name below (e.g., turmeric, soybean oil, salmon) to inspect its biological properties directly using our custom <code>ingredient_inflammation_db</code> database.
                  </p>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={ingredientSearchText}
                    onChange={(e) => setIngredientSearchText(e.target.value)}
                    placeholder="Enter an ingredient, e.g., Green Tea, Soy Oil, Ghee..."
                    className="flex-1 bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-orange-500 font-sans"
                    onKeyDown={(e) => e.key === "Enter" && inspectIngredient()}
                  />
                  <button
                    onClick={() => inspectIngredient()}
                    disabled={ingredientLoading || !ingredientSearchText.trim()}
                    className="bg-orange-650 hover:bg-orange-600 disabled:bg-zinc-900 disabled:border-zinc-850 disabled:text-zinc-650 text-white font-bold text-xs py-1.5 px-4 rounded border border-orange-500 disabled:border-zinc-800 transition-colors cursor-pointer"
                  >
                    {ingredientLoading ? "Inspecting..." : "Search"}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] text-zinc-500 self-center mr-1">Quick Select:</span>
                  {["Okra", "Natto", "Soybean Oil", "Refined Sugar", "Salmon", "Fried Chicken"].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        setIngredientSearchText(tag);
                        inspectIngredient(tag);
                      }}
                      className="px-2 py-0.5 rounded text-[10px] bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-orange-400 transition-all font-sans cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                {ingredientLoading && (
                  <div className="py-4 text-center">
                    <div className="h-5 w-5 border border-zinc-800 border-t-orange-500 rounded-full animate-spin mx-auto" />
                    <span className="text-[10px] text-orange-400 font-mono mt-2 block animate-pulse">
                      CALLING MCP TOOL: ingredient_inflammation_db...
                    </span>
                  </div>
                )}

                {ingredientError && (
                  <p className="text-xs text-rose-400 font-sans">{ingredientError}</p>
                )}

                {ingredientResult && ingredientResult.success && (
                  <div className="p-3 bg-zinc-900/60 rounded border border-zinc-850 flex items-start gap-3 animate-fade-in">
                    <div className="text-center flex-shrink-0">
                      <span className="text-[9px] text-zinc-500 block uppercase font-mono">Stress Score</span>
                      <span className={`text-xl font-black font-mono ${
                        ingredientResult.data.inflammation_score >= 56 
                          ? "text-rose-400" 
                          : ingredientResult.data.inflammation_score >= 21 
                          ? "text-orange-400" 
                          : "text-emerald-400"
                      }`}>
                        {ingredientResult.data.inflammation_score}
                      </span>
                    </div>
                    
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-200 font-sans">
                          {ingredientResult.data.ingredient}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                          ingredientResult.data.category === 'Pro-inflammatory' 
                            ? 'bg-rose-950/40 text-rose-400 border border-rose-900/40' 
                            : ingredientResult.data.category === 'Anti-inflammatory' 
                            ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/40' 
                            : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                        }`}>
                          {ingredientResult.data.category === 'Pro-inflammatory' ? '🔥 Pro-inflammatory' : ingredientResult.data.category === 'Anti-inflammatory' ? '🌱 Anti-inflammatory' : '⚪ Neutral'}
                        </span>
                        <span className="text-[8px] text-zinc-550 font-mono italic">
                          Source: {ingredientResult.source}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 font-sans leading-relaxed">
                        {ingredientResult.data.reason}
                      </p>
                    </div>
                  </div>
                )}

              </div>

            </div>
          )}

        </section>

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
