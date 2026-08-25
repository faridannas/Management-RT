import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function Toast({ message, onDone, duration = 2000 }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      onDone?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onDone]);

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-900 text-white shadow-2xl text-sm font-medium">
        <CheckCircle2 size={18} className="text-emerald-400" />
        {message}
      </div>
    </div>
  );
}
