import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Bot,
  ClipboardCheck,
  GraduationCap,
  LayoutGrid,
  Settings2,
  UserCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface PorashonaShellProps {
  children: React.ReactNode;
}

export function PorashonaShell({ children }: PorashonaShellProps) {
  const { language } = useLanguage();
  const location = useLocation();
  const bn = language === 'bn';

  const tabs = [
    {
      to: '/modules/porashona-360',
      label: bn ? 'ওভারভিউ' : 'Overview',
      icon: LayoutGrid,
      exact: true,
    },
    {
      to: '/modules/porashona-360/subjects',
      label: bn ? 'বিষয় ও অধ্যায়' : 'Subjects & Lessons',
      icon: BookOpen,
      exact: false,
    },
    {
      to: '/modules/porashona-360/ai-tutor',
      label: bn ? 'এআই টিউটর' : 'AI Tutor',
      icon: Bot,
      exact: false,
    },
    {
      to: '/modules/porashona-360/assessments',
      label: bn ? 'কুইজ ও পরীক্ষা' : 'Quizzes & Exams',
      icon: ClipboardCheck,
      exact: false,
    },
    {
      to: '/modules/porashona-360/student',
      label: bn ? 'শিক্ষার্থী' : 'Student Hub',
      icon: GraduationCap,
      exact: false,
    },
    {
      to: '/modules/porashona-360/teacher',
      label: bn ? 'শিক্ষক' : 'Teacher',
      icon: UserCheck,
      exact: false,
    },
    {
      to: '/modules/porashona-360/parent',
      label: bn ? 'অভিভাবক' : 'Parent',
      icon: Users,
      exact: false,
    },
    {
      to: '/modules/porashona-360/admin',
      label: bn ? 'অ্যাডমিন সিএমএস' : 'Admin CMS',
      icon: Settings2,
      exact: false,
    },
  ];

  const isActive = (to: string, exact: boolean) => {
    const normalizedPath = location.pathname.startsWith('/modules/')
      ? location.pathname
      : `/modules${location.pathname}`;
    if (exact) return normalizedPath === to;
    return normalizedPath.startsWith(to);
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-slate-50">
      {/* Sticky Module Sub-Navigation */}
      <div className="sticky top-[68px] z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="hidden items-center gap-2 py-3 text-sm font-bold text-[#061428] lg:flex whitespace-nowrap shrink-0">
            <GraduationCap className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
            <span className="font-display">PORASHONA 360</span>
          </div>

          <nav
            aria-label="Porashona 360 sections"
            className="flex flex-1 items-center gap-1 overflow-x-auto py-2 lg:justify-end"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = isActive(tab.to, tab.exact);
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#061428] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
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
