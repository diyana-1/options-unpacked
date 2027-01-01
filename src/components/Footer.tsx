import React from 'react';
import { MANDATORY_DISCLAIMER } from '../data/optionsData';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-14 border-t editorial-hairline bg-[#EFF8D2]/70 px-4 py-8 text-center">
      <div className="max-w-[1120px] mx-auto space-y-1.5">
        <p className="font-editorial font-bold text-[15.5px] text-[#263D12] tracking-[-0.01em]">
          {MANDATORY_DISCLAIMER}
        </p>
        <p className="text-[12.5px] text-[#536A39]">
          Created by Nordiyana Kamilia binti Mustaffa Kamal • BSMS 3331 Financial Derivatives I • Instructor: Assoc. Prof. Dr. Hafizah Binti Bahaludin
        </p>
      </div>
    </footer>
  );
};
