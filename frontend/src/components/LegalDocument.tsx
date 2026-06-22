/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LegalSection } from '../data/legal';
import { Shield, FileText, ArrowLeft } from 'lucide-react';

interface LegalDocumentProps {
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: LegalSection[];
  onBack?: () => void;
}

export default function LegalDocument({
  title,
  subtitle,
  updatedAt,
  sections,
  onBack,
}: LegalDocumentProps) {
  return (
    <div className="animate-fade-in max-w-3xl">
      {onBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-mono text-neutral-400 hover:text-white mb-6 cursor-pointer"
        >
          <ArrowLeft size={14} />
          Kembali
        </button>
      )}

      <div className="bg-gradient-to-br from-[#12121a] to-[#0a0a0f] border border-[#1b1b2a] rounded-2xl p-8 mb-8">
        <div className="flex items-center gap-3 mb-4">
          {title.includes('Privasi') ? (
            <Shield className="text-amber-500" size={28} />
          ) : (
            <FileText className="text-amber-500" size={28} />
          )}
          <div>
            <h2 className="font-display text-2xl lg:text-3xl font-bold text-white uppercase tracking-tight">
              {title}
            </h2>
            <p className="text-neutral-400 text-sm mt-1">{subtitle}</p>
          </div>
        </div>
        <p className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
          Terakhir diperbarui: {updatedAt}
        </p>
      </div>

      <div className="space-y-6">
        {sections.map(section => (
          <section
            key={section.id}
            id={section.id}
            className="bg-[#0c0c14] border border-[#1b1b2a] rounded-xl p-6 scroll-mt-24"
          >
            <h3 className="font-bold text-white text-sm mb-3">{section.title}</h3>
            {section.paragraphs.map((p, i) => (
              <p key={i} className="text-xs text-neutral-400 leading-relaxed mb-3 last:mb-0">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc list-inside space-y-1.5 mt-2">
                {section.bullets.map((b, i) => (
                  <li key={i} className="text-xs text-neutral-300 leading-relaxed">
                    {b}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <p className="text-center text-[10px] text-neutral-600 font-mono mt-10 pb-4">
        © 2026 HypeMerch · Pertanyaan hukum: halo@hypemerch.id
      </p>
    </div>
  );
}
