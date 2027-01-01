import React, { useEffect } from 'react';
import { GLOSSARY_ITEMS, MANDATORY_DISCLAIMER } from '../data/optionsData';

interface GlossaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[500] bg-[#263D12]/35 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Glossary"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="w-[min(400px,92vw)] bg-[#FAFDF2] h-full p-6 overflow-y-auto border-l-2 border-[#628B2A] shadow-[0_20px_44px_rgba(38, 61, 18,0.16)] animate-panel-in">
        <div className="flex items-center justify-between gap-3 pb-3.5 mb-4 border-b editorial-hairline">
          <div>
            <div className="text-[10.5px] font-mono-num uppercase tracking-[0.14em] text-[#8FB547]">
              Quick Reference
            </div>
            <h2 className="font-editorial text-[24px] font-bold text-[#263D12]">
              Plain-English <em className="italic text-[#628B2A]">Glossary</em>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#D84F2A] bg-[#FCEAE4] text-[#D84F2A] font-ui font-bold text-[12.5px] px-3 py-1.5 rounded-[10px] cursor-pointer hover:bg-[#FADCD2] transition-colors"
            aria-label="Close Quick Glossary"
          >
            Close ✕
          </button>
        </div>

        <div className="space-y-2.5">
          {GLOSSARY_ITEMS.map((item) => (
            <div
              key={item.term}
              className="bg-[#FFFFFF] border border-[#628B2A]/16 rounded-[12px] px-3.5 py-3"
            >
              <strong className="block text-[#628B2A] font-editorial text-[15.5px] mb-0.5">
                {item.term}
              </strong>
              <span className="text-[13.5px] text-[#536A39] leading-snug">{item.definition}</span>
            </div>
          ))}
        </div>

        <p className="mt-5 pt-3 border-t editorial-hairline text-[12.5px] text-[#536A39]">
          {MANDATORY_DISCLAIMER}
        </p>
      </aside>
    </div>
  );
};
