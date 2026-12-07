import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTop({ lang = 'en' }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > 300);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  const label = lang === 'bn' ? 'উপরে যান' : 'Back to top';

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      title={label}
      aria-label={label}
      className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-2xl bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/30 border border-red-400/30 flex items-center justify-center transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
