import { ChevronDown, ChevronUp, Equal, Minus, TriangleAlert } from 'lucide-react';

export const priorities = [
  { id: 'urgent', name: 'Срочный', icon: <TriangleAlert size={18} color="#ef4444" /> },
  { id: 'high', name: 'Высокий', icon: <ChevronUp size={18} color="#f97316" /> },
  { id: 'medium', name: 'Средний', icon: <Equal size={18} color="#eab308" /> },
  { id: 'low', name: 'Низкий', icon: <ChevronDown size={18} color="#3b82f6" /> },
  { id: 'none', name: 'Без приоритета', icon: <Minus size={18} color="#8a8984" /> },
];

export function PriorityIcon({ priority }: { priority: string }) {
  const item = priorities.find((item) => item.id === priority);

  return (
    <span title={item?.name} className="grid size-5 shrink-0 place-items-center">
      {item?.icon}
    </span>
  );
}
