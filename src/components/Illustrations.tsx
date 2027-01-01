import React from 'react';
import type { AllyId } from '../data/optionsData';

export const BullBadgeSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="24" cy="26" r="14" fill="#628B2A" />
    <path d="M10 18C6 12 9 7 15 10" stroke="#FFA900" strokeWidth="4" strokeLinecap="round" />
    <path d="M38 18C42 12 39 7 33 10" stroke="#FFA900" strokeWidth="4" strokeLinecap="round" />
    <circle cx="19" cy="24" r="2.2" fill="#EFF8D2" />
    <circle cx="29" cy="24" r="2.2" fill="#EFF8D2" />
    <ellipse cx="24" cy="32" rx="7" ry="4.5" fill="#8FB547" />
    <circle cx="21.5" cy="32" r="1.3" fill="#263D12" />
    <circle cx="26.5" cy="32" r="1.3" fill="#263D12" />
  </svg>
);

export const BearBadgeSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <circle cx="14" cy="14" r="6" fill="#D84F2A" />
    <circle cx="34" cy="14" r="6" fill="#D84F2A" />
    <circle cx="24" cy="26" r="14" fill="#D84F2A" />
    <circle cx="19" cy="23" r="2.2" fill="#FAFDF2" />
    <circle cx="29" cy="23" r="2.2" fill="#FAFDF2" />
    <ellipse cx="24" cy="31" rx="6.5" ry="4.5" fill="#FCEAE4" />
    <circle cx="24" cy="29.5" r="2" fill="#263D12" />
  </svg>
);

export const ButterflyBadgeSvg: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <ellipse cx="15" cy="20" rx="9" ry="7" fill="#FFA900" />
    <ellipse cx="33" cy="20" rx="9" ry="7" fill="#FFA900" />
    <ellipse cx="17" cy="30" rx="6.5" ry="5.5" fill="#8FB547" />
    <ellipse cx="31" cy="30" rx="6.5" ry="5.5" fill="#8FB547" />
    <rect x="22" y="13" width="4" height="23" rx="2" fill="#263D12" />
  </svg>
);

export const AllyEmblem: React.FC<{ animal: AllyId; className?: string }> = ({ animal, className }) => {
  if (animal === 'bull') return <BullBadgeSvg className={className} />;
  if (animal === 'bear') return <BearBadgeSvg className={className} />;
  return <ButterflyBadgeSvg className={className} />;
};
