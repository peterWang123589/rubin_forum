// Enhanced Assets following the "Cute/Flat" reference style

export interface AvatarAsset {
  id: string;
  path: string; // Main path (Front for hair)
  backPath?: string; // Optional Background layer (e.g. back hair)
  viewBox?: string;
  fill?: string; // Optional forced fill
}

export type AvatarStyleFeature = "hair" | "eyes" | "mouth" | "clothes" | "face";

// Pastel Palette from Reference
export const AVATAR_COLORS = {
  background: [
    "#e3f1e5",
    "#ddece3",
    "#fdf3e2",
    "#f6f7d4",
    "#e6e6fa",
    "#ffebee",
    "#e0f2f1",
    "#fff8e1",
  ],
  skin: [
    "#ffe0bd",
    "#ffcd94",
    "#f1c27d",
    "#eac086",
    "#ffad60",
    "#8d5524",
    "#c68642",
    "#e0ac69",
  ],
  hair: [
    "#1a3c34",
    "#2d4d44",
    "#3e2723",
    "#fbc02d",
    "#e65100",
    "#5d4037",
    "#fafafa",
    "#ffecb3",
    "#212121",
    "#5e35b1",
  ],
  clothes: [
    "#6ce6c1",
    "#80cbc4",
    "#a5d6a7",
    "#4db6ac",
    "#81c784",
    "#ffab91",
    "#ce93d8",
    "#90caf9",
    "#ffcc80",
  ],
  outline: "#1a3c34", // Dark Green/Black Stroke
};

export const EARS_PATH =
  "M62,150 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0 M170,150 a12,12 0 1,0 24,0 a12,12 0 1,0 -24,0";
export const FACE_MAIN_PATH =
  "M128,65 c-45,0 -78,35 -78,75 c0,35 25,65 60,75 c-10,15 -15,30 -15,40 h66 c0,-10 -5,-25 -15,-40 c35,-10 60,-40 60,-75 c0,-40 -33,-75 -78,-75";

// Kept for backward references if needed
export const FACE_SHAPE: AvatarAsset = {
  id: "base",
  path: FACE_MAIN_PATH,
};

export const HAIR_STYLES: AvatarAsset[] = [
  {
    id: "boy_short",
    backPath: "",
    path: "M70,110 C70,70 95,50 128,50 C161,50 186,70 186,110 C186,120 180,125 180,110 C175,70 160,65 128,65 C96,65 81,70 76,110 C76,125 70,120 70,110 Z",
  },
  {
    id: "bob_cut",
    backPath:
      "M60,110 C50,110 40,120 40,160 40,200 70,200 128,200 186,200 216,200 216,160 216,120 206,110 196,110 Z",
    path: "M60,110 C60,60 90,40 128,40 C166,40 196,60 196,110 C196,130 180,130 180,110 C180,90 170,70 128,70 C86,70 76,90 76,110 C76,130 60,130 60,110 Z",
  },
  {
    id: "curly",
    backPath:
      "M40,140 c-20,-10 -20,-50 0,-60 c10,-40 80,-60 88,-60 c60,0 80,40 88,60 c20,10 20,50 0,60 c0,40 -20,60 -40,60 H80 c-20,0 -40,-20 -40,-60",
    path: "M50,120 c0,-30 20,-50 30,-50 c10,0 20,10 20,20 c0,10 10,10 10,0 c0,-20 20,-30 30,-30 c20,0 30,20 30,30 c0,20 20,20 30,0 c10,-10 20,-10 30,0",
  },
  {
    id: "long",
    backPath: "M50,100 L40,240 H216 L206,100 Z",
    path: "M128,50 C80,50 60,80 60,140 L60,180 C60,200 80,180 80,160 L80,120 C80,90 100,80 128,80 C156,80 176,90 176,120 L176,160 C176,180 196,200 196,180 L196,140 C196,80 176,50 128,50 Z",
  },
  {
    id: "bun",
    backPath: "",
    path: "M128,20 C145,20 158,33 158,50 C158,60 150,65 150,65 C170,70 186,85 186,110 C186,130 170,130 170,110 C170,80 150,70 128,70 C106,70 86,80 86,110 C86,130 70,130 70,110 C70,85 86,70 106,65 C106,65 98,60 98,50 C98,33 111,20 128,20 Z",
  },
  {
    id: "pixie",
    backPath: "",
    path: "M128,50 C160,50 186,70 186,100 C186,110 180,115 175,105 C170,95 160,65 128,70 C96,65 86,95 81,105 C76,115 70,110 70,100 C70,70 96,50 128,50 Z",
  },
  {
    id: "afro",
    backPath:
      "M128,20 C80,20 30,60 30,120 C30,170 60,200 70,200 C70,180 80,160 80,160 L176,160 C176,160 186,180 186,200 C196,200 226,170 226,120 C226,60 176,20 128,20 Z",
    path: "", // Afro is mostly back hair
  },
  {
    id: "mohawk",
    backPath: "",
    path: "M128,30 C138,30 148,40 148,80 L148,120 C148,120 138,130 128,130 C118,130 108,120 108,120 L108,80 C108,40 118,30 128,30 Z",
  },
  {
    id: "bald",
    backPath: "",
    path: "", // No hair
  },
];

export const EYES: AvatarAsset[] = [
  {
    id: "dots",
    path: "M100,145 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0 M140,145 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0",
  },
  {
    id: "glasses",
    path: "M90,145 a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0 M136,145 a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0 M120,145 h16",
  },
  { id: "happy", path: "M95,145 q10,-12 20,0 M141,145 q10,-12 20,0" },
  { id: "sleepy", path: "M95,150 q10,5 20,0 M141,150 q10,5 20,0" },
  {
    id: "wink",
    path: "M95,145 q10,12 20,0 M140,145 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0",
  },
  {
    id: "star_eyes",
    path: "M108,145 l-4,4 l-4,-4 l4,-4 z M148,145 l-4,4 l-4,-4 l4,-4 z",
  }, // Diamond stars
  { id: "closed", path: "M95,145 h20 M141,145 h20" },
  { id: "suspicious", path: "M95,140 h20 M141,140 q10,12 20,0" },
  {
    id: "wide",
    path: "M100,145 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 M110,145 a2,2 0 1,1 4,0 a2,2 0 1,1 -4,0 M150,145 a2,2 0 1,1 4,0 a2,2 0 1,1 -4,0",
  },
  {
    id: "cry",
    path: "M95,145 q10,-12 20,0 M141,145 q10,-12 20,0 M98,160 v10 M154,160 v10",
  },
];

export const MOUTH: AvatarAsset[] = [
  { id: "smile", path: "M113,170 q15,15 30,0" },
  { id: "big_smile", path: "M110,170 q18,25 36,0" },
  { id: "neutral", path: "M118,175 h20" },
  { id: "o", path: "M120,175 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0" },
  { id: "frown", path: "M100,185 q28,-15 56,0" },
  { id: "tongue", path: "M113,175 q15,0 30,0 q-5,15 -15,15 q-10,0 -15,-15" },
  { id: "teeth", path: "M110,170 h36 v10 h-36 z M110,175 h36" },
  { id: "cat", path: "M128,175 q-10,5 -15,0 M128,175 q10,5 15,0" },
  { id: "smirk", path: "M113,175 q15,5 30,-5" },
  { id: "gasp", path: "M128,175 a5,8 0 1,0 0.1,0" },
];

export const CLOTHES: AvatarAsset[] = [
  {
    id: "round",
    path: "M50,256 C50,220 80,200 128,200 C176,200 206,220 206,256 Z",
  },
  {
    id: "collared",
    path: "M50,256 C50,220 80,200 128,200 C176,200 206,220 206,256 Z M128,200 l-20,30 h40 Z",
    fill: "#ffffff",
  },
  {
    id: "tshirt",
    path: "M50,256 v-40 q78,-20 156,0 v40 z M110,210 q18,15 36,0",
  },
  {
    id: "vneck",
    path: "M50,256 C50,220 80,200 128,200 C176,200 206,220 206,256 Z M128,200 l0,40",
  }, // V-neck line
  {
    id: "hoodie",
    path: "M50,256 C50,200 80,180 128,180 C176,180 206,200 206,256 Z M80,256 C80,220 128,220 176,256",
  },
  {
    id: "suit",
    path: "M50,256 C50,220 80,200 128,200 C176,200 206,220 206,256 Z M128,200 l-10,60 M128,200 l10,60 M128,200 l-20,30 h40 Z",
    fill: "#333",
  },
  { id: "dress", path: "M60,256 l-10,-50 q78,-30 156,0 l-10,50 z" },
  { id: "tank", path: "M70,256 v-56 q58,20 116,0 v56 z" },
];
