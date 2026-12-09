import {
  Truck,
  Package,
  ClipboardList,
  Users,
  Sparkles,
  Shield,
  Zap,
  HardHat,
  Stethoscope,
  Landmark,
  Building2,
  Factory,
  GraduationCap,
  Store,
  type LucideProps,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<LucideProps>> = {
  Truck,
  Package,
  ClipboardList,
  Users,
  Sparkles,
  Shield,
  Zap,
  HardHat,
  Stethoscope,
  Landmark,
  Building2,
  Factory,
  GraduationCap,
  Store,
};

interface ServiceIconProps {
  name: string;
  className?: string;
  size?: number;
}

export function ServiceIcon({ name, className, size = 24 }: ServiceIconProps) {
  const Icon = iconMap[name];
  if (!Icon) return null;
  return <Icon className={className} size={size} />;
}

