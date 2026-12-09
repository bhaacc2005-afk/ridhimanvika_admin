export interface DivisionPreset {
  code: string;
  name: string;
  icon: string;
}

export const divisionPresets: DivisionPreset[] = [
  { code: "TRN", name: "Transport Services", icon: "Truck" },
  { code: "RCR", name: "Road Carrier Services", icon: "Package" },
  { code: "GTA", name: "Goods Transport Agency (GTA)", icon: "ClipboardList" },
  { code: "MNP", name: "Manpower Supply", icon: "Users" },
  { code: "HSK", name: "Housekeeping Services", icon: "Sparkles" },
  { code: "SEC", name: "Security Services", icon: "Shield" },
  { code: "ELC", name: "Electrical Contract Works", icon: "Zap" },
  { code: "CVL", name: "Civil Contract Works", icon: "HardHat" },
  { code: "MED", name: "Medical & Surgical Distribution", icon: "Stethoscope" },
  { code: "ADM", name: "Administration & HR", icon: "Building2" },
];
