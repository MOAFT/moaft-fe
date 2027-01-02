export type ToolOption = { label: string; value: string };

// AI 텍스트·대화
const AI_CHAT_TOOLS: ToolOption[] = [
  { label: "ChatGPT", value: "ChatGPT" },
  { label: "Claude", value: "Claude" },
  { label: "Gemini", value: "Gemini" },
  { label: "Perplexity", value: "Perplexity" },
  { label: "Copilot", value: "Copilot" },
  { label: "Grok", value: "Grok" },
  { label: "DeepSeek", value: "DeepSeek" },
  { label: "뤼튼", value: "뤼튼" },
  { label: "클로바X", value: "클로바X" },
  { label: "Llama", value: "Llama" },
  { label: "Mistral", value: "Mistral" },
  { label: "Qwen", value: "Qwen" },
  { label: "Kimi", value: "Kimi" },
];

// AI 이미지 생성
const AI_IMAGE_TOOLS: ToolOption[] = [
  { label: "Midjourney", value: "Midjourney" },
  { label: "Stable Diffusion", value: "StableDiffusion" },
  { label: "DALL·E", value: "DALL·E" },
  { label: "GPT Image", value: "GPTImage" },
  { label: "Adobe Firefly", value: "AdobeFirefly" },
  { label: "Leonardo AI", value: "LeonardoAI" },
  { label: "Flux", value: "Flux" },
  { label: "Ideogram", value: "Ideogram" },
  { label: "ComfyUI", value: "ComfyUI" },
  { label: "Imagen", value: "Imagen" },
  { label: "Nanobanana", value: "Nanobanana" },
  { label: "Whisk", value: "Whisk" },
  { label: "Krea", value: "Krea" },
  { label: "Recraft", value: "Recraft" },
  { label: "Magnific", value: "Magnific" },
  { label: "Seedream", value: "Seedream" },
  { label: "Photoroom", value: "Photoroom" },
];

// AI 영상 생성
const AI_VIDEO_TOOLS: ToolOption[] = [
  { label: "Sora", value: "Sora" },
  { label: "Runway", value: "Runway" },
  { label: "Pika", value: "Pika" },
  { label: "Kling", value: "Kling" },
  { label: "Veo", value: "Veo" },
  { label: "Luma Dream Machine", value: "LumaDreamMachine" },
  { label: "Hailuo", value: "Hailuo" },
  { label: "Higgsfield", value: "Higgsfield" },
  { label: "Seedance", value: "Seedance" },
  { label: "WAN", value: "WAN" },
  { label: "HeyGen", value: "HeyGen" },
  { label: "Synthesia", value: "Synthesia" },
  { label: "D-ID", value: "D-ID" },
  { label: "Vrew", value: "Vrew" },
  { label: "CapCut", value: "CapCut" },
];

// AI 오디오·음성
const AI_AUDIO_TOOLS: ToolOption[] = [
  { label: "Suno", value: "Suno" },
  { label: "Udio", value: "Udio" },
  { label: "ElevenLabs", value: "ElevenLabs" },
  { label: "Typecast", value: "Typecast" },
  { label: "클로바더빙", value: "클로바더빙" },
  { label: "Whisper", value: "Whisper" },
  { label: "Stable Audio", value: "StableAudio" },
  { label: "AIVA", value: "AIVA" },
];

// AI 코딩
const AI_CODE_TOOLS: ToolOption[] = [
  { label: "Claude Code", value: "ClaudeCode" },
  { label: "Cursor", value: "Cursor" },
  { label: "GitHub Copilot", value: "GitHubCopilot" },
  { label: "Codex", value: "Codex" },
  { label: "Gemini CLI", value: "GeminiCLI" },
  { label: "Windsurf", value: "Windsurf" },
  { label: "Lovable", value: "Lovable" },
  { label: "v0", value: "v0" },
  { label: "Bolt", value: "Bolt" },
  { label: "Replit", value: "Replit" },
  { label: "Devin", value: "Devin" },
  { label: "Cline", value: "Cline" },
];

// 디자인·시각화
const DESIGN_TOOLS: ToolOption[] = [
  { label: "Figma Make", value: "FigmaMake" },
  { label: "Figma", value: "Figma" },
  { label: "Canva", value: "Canva" },
  { label: "Photoshop", value: "Photoshop" },
  { label: "Illustrator", value: "Illustrator" },
  { label: "Premiere Pro", value: "PremierePro" },
  { label: "After Effects", value: "AfterEffects" },
  { label: "DaVinci Resolve", value: "DaVinciResolve" },
  { label: "Blender", value: "Blender" },
  { label: "Spline", value: "Spline" },
  { label: "Framer", value: "Framer" },
  { label: "미리캔버스", value: "미리캔버스" },
];

// 생산성·자동화
const PRODUCTIVITY_TOOLS: ToolOption[] = [
  { label: "NotebookLM", value: "NotebookLM" },
  { label: "Notion AI", value: "NotionAI" },
  { label: "Gamma", value: "Gamma" },
  { label: "Napkin AI", value: "NapkinAI" },
  { label: "Manus", value: "Manus" },
  { label: "Genspark", value: "Genspark" },
  { label: "Zapier", value: "Zapier" },
  { label: "Make", value: "Make" },
  { label: "n8n", value: "n8n" },
  { label: "Dify", value: "Dify" },
];

// Combobox에서 사용하는 전체 도구 목록 (순서 유지)
export const ALL_TOOL_OPTIONS: ToolOption[] = [
  ...AI_CHAT_TOOLS,
  ...AI_IMAGE_TOOLS,
  ...AI_VIDEO_TOOLS,
  ...AI_AUDIO_TOOLS,
  ...AI_CODE_TOOLS,
  ...DESIGN_TOOLS,
  ...PRODUCTIVITY_TOOLS,
  { label: "알 수 없음", value: "알 수 없음" },
];
