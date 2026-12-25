import { Circle, CircleCheck, CircleDashed, CircleX, Contrast } from 'lucide-react';

type Props = { group: string; color?: string; size?: number };

export function StateIcon({ group, color, size }: Props) {
  let icon = <CircleDashed color={color || '#a9a8a3'} size={size} />;
  if (group === 'unstarted') icon = <Circle color={color || '#dddcd8'} size={size} />;
  if (group === 'started') icon = <Contrast color={color || '#f2a33c'} size={size} />;
  if (group === 'completed') icon = <CircleCheck color={color || '#4fca8b'} size={size} />;
  if (group === 'cancelled') icon = <CircleX color={color || '#ff9a94'} size={size} />;

  return <span className="shrink-0">{icon}</span>;
}
