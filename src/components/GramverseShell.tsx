import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface GramverseShellProps {
  children: React.ReactNode;
}

export function GramverseShell({ children }: GramverseShellProps) {
  const { language } = useLanguage();
  const location = useLocation();
  const bn = language === 'bn';

  const tabs = [
    { to: '/modules/gramverse', label: bn ? 'ওভারভিউ' : 'Overview', exact: true },
    {
      to: '/modules/gramverse/directory',
      label: bn ? 'গ্রাম ডিরেক্টরি' : 'Village Directory',
    },
    {
      to: '/modules/gramverse/services',
      label: bn ? 'স্থানীয় সেবা' : 'Local Services',
    },
    {
      to: '/modules/gramverse/community',
      label: bn ? 'কমিউনিটি ও নোটিশ' : 'Community & Notices',
    },
    {
      to: '/modules/gramverse/agriculture',
      label: bn ? 'কৃষি সহায়তা' : 'Agriculture Support',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Module Identity & Sticky Sub-Navigation */}
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
            <div className="flex items-center gap-3">
              {/* Bespoke GRAMVERSE Emblem */}
              <svg
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="h-9 w-9 shrink-0"
                aria-hidden="true"
              >
                <rect width="40" height="40" rx="10" fill="#061428" />
                <circle cx="26" cy="14" r="5" fill="#F42A41" />
                <path
                  d="M9 27C13 21 18 19 23 22C26 24 29 22 32 19V31H9V27Z"
                  fill="#006A4E"
                />
                <path
                  d="M15 24C15 19.5 18 16 21 15C20.5 19 18.5 22.5 15 24Z"
                  fill="#10B981"
                />
              </svg>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-extrabold tracking-tight text-[#061428]">
                    GRAMVERSE
                  </span>
                  <span className="text-xs text-slate-400" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs font-medium text-[#006A4E]">
                    {bn ? 'ডিজিটাল গ্রাম ও স্থানীয় সেবা' : 'Digital Village & Local Services'}
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-[#006A4E] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{bn ? 'BANGLAVERSE হোম' : 'BANGLAVERSE Home'}</span>
            </Link>
          </div>

          {/* Sub-Navigation Bar */}
          <nav
            aria-label="GRAMVERSE sections"
            className="-mb-px flex items-center gap-1 overflow-x-auto pb-0.5"
          >
            {tabs.map((tab) => {
              const normalizedPath = location.pathname.startsWith('/modules/')
                ? location.pathname
                : `/modules${location.pathname}`;
              const isActive = tab.exact
                ? normalizedPath === tab.to
                : normalizedPath.startsWith(tab.to);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`min-h-[42px] border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-[#006A4E] text-[#006A4E]'
                      : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {children}
    </div>
  );
}
