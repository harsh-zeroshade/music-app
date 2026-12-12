import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  icon: LucideIcon;
  title: string;
  body?: string;
  action?: ReactNode;
}

export default function EmptyState({ icon: Icon, title, body, action }: Props) {
  return (
    <div className="flex flex-col items-center rounded-xl bg-sp-800 px-6 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-sp-700 text-sp-sub">
        <Icon size={26} />
      </span>
      <h3 className="mt-5 font-display text-lg font-bold text-white">{title}</h3>
      {body && <p className="mt-2 max-w-sm text-sm text-sp-sub">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
