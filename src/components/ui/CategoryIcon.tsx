import {
  Award,
  Calendar,
  Cpu,
  Mic,
  Music,
  Rocket,
  Sparkles,
  Trophy,
  Users,
  Wrench,
} from 'lucide-react';

const ICON_MAP = {
  Cpu,
  Music,
  Trophy,
  Wrench,
  Mic,
  Award,
  Sparkles,
  Users,
  Rocket,
  Calendar,
};

export function CategoryIcon({
  name,
  className = 'h-5 w-5',
  color,
}: {
  name: string;
  className?: string;
  color?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Calendar;
  return <Icon className={className} style={color ? { color } : undefined} />;
}
