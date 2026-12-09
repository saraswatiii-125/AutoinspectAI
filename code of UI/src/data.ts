import type { Vehicle, Inspection, ChatMessage, User } from "./types"

export const currentUser: User = {
  id: "u1",
  name: "Alfiya Gavandi",
  email: "alfiya@example.com",
  role: "customer",
}

export const vehicles: Vehicle[] = [
  {
    id: "v1",
    make: "BMW",
    model: "5 Series",
    year: 2019,
    registration: "MH-12-AB-2026",
    color: "Alpine White",
    image:
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=600&h=380&fit=crop&auto=format",
    inspections: ["i1", "i2"],
    healthScore: 78,
    latestInspectionDate: "2024-12-18",
  },
  {
    id: "v2",
    make: "Toyota",
    model: "Fortuner",
    year: 2021,
    registration: "KA-05-MN-4321",
    color: "Phantom Brown",
    image:
      "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=600&h=380&fit=crop&auto=format",
    inspections: ["i3"],
    healthScore: 92,
    latestInspectionDate: "2024-11-30",
  },
  {
    id: "v3",
    make: "Hyundai",
    model: "Creta",
    year: 2022,
    registration: "DL-01-CZ-8890",
    color: "Typhoon Silver",
    image:
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&h=380&fit=crop&auto=format",
    inspections: [],
    healthScore: 97,
    latestInspectionDate: undefined,
  },
]

export const inspections: Inspection[] = [
  {
    id: "i1",
    vehicleId: "v1",
    date: "2024-12-18",
    status: "completed",
    overallScore: 78,
    totalCostMin: 17000,
    totalCostMax: 26000,
    damages: [
      {
        id: "d1",
        part: "Front Bumper",
        type: "Dent",
        severity: "moderate",
        confidence: 94,
        costMin: 5000,
        costMax: 8000,
        recommendation: "Repair Recommended",
        bbox: { x: 5, y: 52, w: 22, h: 30 },
        imageIndex: 0,
      },
      {
        id: "d2",
        part: "Left Door",
        type: "Scratch",
        severity: "minor",
        confidence: 91,
        costMin: 2000,
        costMax: 4000,
        recommendation: "Repainting Recommended",
        bbox: { x: 38, y: 40, w: 18, h: 35 },
        imageIndex: 2,
      },
      {
        id: "d3",
        part: "Left Headlight",
        type: "Broken",
        severity: "severe",
        confidence: 96,
        costMin: 6000,
        costMax: 9000,
        recommendation: "Replacement Recommended",
        bbox: { x: 6, y: 38, w: 14, h: 22 },
        imageIndex: 0,
      },
      {
        id: "d4",
        part: "Bonnet",
        type: "Dent",
        severity: "moderate",
        confidence: 88,
        costMin: 4000,
        costMax: 5000,
        recommendation: "Professional Inspection Recommended",
        bbox: { x: 28, y: 30, w: 30, h: 25 },
        imageIndex: 0,
      },
    ],
    images: [
      {
        label: "Front",
        url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=550&fit=crop&auto=format",
        damages: ["d1", "d3", "d4"],
      },
      {
        label: "Rear",
        url: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
      {
        label: "Left Side",
        url: "https://images.unsplash.com/photo-1788639477143-61eaa06c630f?w=800&h=550&fit=crop&auto=format",
        damages: ["d2"],
      },
      {
        label: "Right Side",
        url: "https://images.unsplash.com/photo-1760713164476-7eb5063b3d07?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
      {
        label: "Close-up",
        url: "https://images.unsplash.com/photo-1703609438732-2fad53e62a4b?w=800&h=550&fit=crop&auto=format",
        damages: ["d2"],
      },
    ],
    aiInsights: [
      "Front bumper dent is moderate — panel repair likely sufficient; no structural damage detected.",
      "Left door scratch is surface-level and may only require professional repainting.",
      "Left headlight is critically damaged — replacement strongly recommended before driving.",
      "Bonnet dent detected near center — recommend PDR (Paintless Dent Repair) evaluation.",
    ],
  },
  {
    id: "i2",
    vehicleId: "v1",
    date: "2024-08-05",
    status: "completed",
    overallScore: 85,
    totalCostMin: 8000,
    totalCostMax: 12000,
    damages: [
      {
        id: "d5",
        part: "Rear Bumper",
        type: "Scratch",
        severity: "minor",
        confidence: 89,
        costMin: 3000,
        costMax: 5000,
        recommendation: "Repainting Recommended",
        bbox: { x: 20, y: 55, w: 60, h: 28 },
        imageIndex: 1,
      },
      {
        id: "d6",
        part: "Right Fender",
        type: "Dent",
        severity: "moderate",
        confidence: 86,
        costMin: 5000,
        costMax: 7000,
        recommendation: "Repair Recommended",
        bbox: { x: 60, y: 35, w: 22, h: 30 },
        imageIndex: 3,
      },
    ],
    images: [
      {
        label: "Front",
        url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
      {
        label: "Rear",
        url: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=550&fit=crop&auto=format",
        damages: ["d5"],
      },
      {
        label: "Left Side",
        url: "https://images.unsplash.com/photo-1760713164476-7eb5063b3d07?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
      {
        label: "Right Side",
        url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=550&fit=crop&auto=format",
        damages: ["d6"],
      },
      {
        label: "Close-up",
        url: "https://images.unsplash.com/photo-1788639477143-61eaa06c630f?w=800&h=550&fit=crop&auto=format",
        damages: ["d5"],
      },
    ],
    aiInsights: [
      "Rear bumper scratch appears surface-level — repainting should fully restore original appearance.",
      "Right fender dent is moderate in depth — PDR may work depending on paint condition.",
    ],
  },
  {
    id: "i3",
    vehicleId: "v2",
    date: "2024-11-30",
    status: "completed",
    overallScore: 92,
    totalCostMin: 4000,
    totalCostMax: 6500,
    damages: [
      {
        id: "d7",
        part: "Front Grille",
        type: "Crack",
        severity: "minor",
        confidence: 92,
        costMin: 4000,
        costMax: 6500,
        recommendation: "Replacement Recommended",
        bbox: { x: 30, y: 42, w: 40, h: 25 },
        imageIndex: 0,
      },
    ],
    images: [
      {
        label: "Front",
        url: "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&h=550&fit=crop&auto=format",
        damages: ["d7"],
      },
      {
        label: "Rear",
        url: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
      {
        label: "Left Side",
        url: "https://images.unsplash.com/photo-1760713164476-7eb5063b3d07?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
      {
        label: "Right Side",
        url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
      {
        label: "Close-up",
        url: "https://images.unsplash.com/photo-1703609438732-2fad53e62a4b?w=800&h=550&fit=crop&auto=format",
        damages: [],
      },
    ],
    aiInsights: [
      "Front grille crack is minor — plastic replacement part typically available and affordable.",
    ],
  },
]

export const initialChatMessages: ChatMessage[] = [
  {
    id: "cm1",
    role: "assistant",
    content:
      "Hello Alfiya! I'm your AutoInspect AI assistant. I have full context of your BMW 5 Series inspection. The latest inspection detected 4 damages with an estimated repair range of ₹17,000–₹26,000. How can I help you understand the results?",
    timestamp: "10:32 AM",
  },
]

export const suggestedQuestions = [
  "What damage was detected on my BMW?",
  "Why is the headlight severity rated severe?",
  "Why is replacement recommended for the headlight?",
  "How was the repair cost estimated?",
  "What should I prioritize repairing first?",
  "Is the bonnet dent safe to drive with?",
]

export const monthlyInspections = [
  { month: "Jul", count: 12 },
  { month: "Aug", count: 19 },
  { month: "Sep", count: 15 },
  { month: "Oct", count: 24 },
  { month: "Nov", count: 31 },
  { month: "Dec", count: 28 },
]

export const damageTypeDistribution = [
  { type: "Dent", count: 42, color: "#0ea5e9" },
  { type: "Scratch", count: 35, color: "#06b6d4" },
  { type: "Broken Part", count: 18, color: "#8b5cf6" },
  { type: "Crack", count: 12, color: "#f97316" },
  { type: "Corrosion", count: 8, color: "#ef4444" },
]

export const severityDistribution = [
  { severity: "Minor", count: 52, color: "#22c55e" },
  { severity: "Moderate", count: 34, color: "#f97316" },
  { severity: "Severe", count: 14, color: "#ef4444" },
]

export const garageQuotes = [
  {
    name: "AutoFix Pro",
    location: "Baner, Pune",
    quote: 22000,
    rating: 4.8,
    eta: "3–5 days",
    recommended: true,
  },
  {
    name: "SpeedCraft Motors",
    location: "Viman Nagar, Pune",
    quote: 19500,
    rating: 4.5,
    eta: "4–6 days",
    recommended: false,
  },
  {
    name: "BMW Authorized Service",
    location: "Koregaon Park, Pune",
    quote: 28000,
    rating: 4.9,
    eta: "2–4 days",
    recommended: false,
  },
]
