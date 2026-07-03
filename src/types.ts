export interface ForensicInsight {
  title: string;
  description: string;
}

export interface InflameVerdict {
  food_name_en: string;
  food_name_zh: string;
  context_detected: "Out-of-Home/Restaurant" | "Home-Cooked";
  inflammation_status: "Pro-inflammatory" | "Neutral" | "Anti-inflammatory";
  anti_inflammatory_score: number; // 0-100
  key_nutrients_detected_en: string[];
  key_nutrients_detected_zh: string[];
  police_verdict_en: string;
  police_verdict_zh: string;
  forensic_insights?: ForensicInsight[];
  is_fallback?: boolean;
  model_used?: string;
}

export interface AnalysisRequest {
  image: string; // base64 string
  mimeType: string;
  isHomeCooked: boolean;
  context?: string; // "Out-of-Home/Restaurant" or "Home-Cooked"
  additionalNotes?: string;
}

export interface AnalysisResponse {
  success: boolean;
  verdict?: InflameVerdict;
  error?: string;
}
