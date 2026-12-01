import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  Building2,
  CalendarClock,
  HeartPulse,
  LayoutGrid,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  UserCircle2,
  Video,
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface DoctorKhanaShellProps {
  children: React.ReactNode;
}

export function DoctorKhanaShell({ children }: DoctorKhanaShellProps) {
  const { language } = useLanguage();
  const location = useLocation();
  const bn = language === 'bn';

  const tabs = [
    {
      to: '/modules/digital-doctor-khana',
      label: bn ? 'ওভারভিউ' : 'Overview',
      icon: LayoutGrid,
      exact: true,
    },
    {
      to: '/modules/digital-doctor-khana/doctors',
      label: bn ? 'চিকিৎসক' : 'Doctors',
      icon: Stethoscope,
      exact: false,
    },
    {
      to: '/modules/digital-doctor-khana/facilities',
      label: bn ? 'হাসপাতাল ও ক্লিনিক' : 'Facilities',
      icon: Building2,
      exact: false,
    },
    {
      to: '/modules/digital-doctor-khana/appointments',
      label: bn ? 'অ্যাপয়েন্টমেন্ট' : 'Appointments',
      icon: CalendarClock,
      exact: false,
    },
    {
      to: '/modules/digital-doctor-khana/telemedicine',
      label: bn ? 'টেলিমেডিসিন' : 'Telemedicine',
      icon: Video,
      exact: false,
    },
    {
      to: '/modules/digital-doctor-khana/health-info',
      label: bn ? 'স্বাস্থ্য তথ্য' : 'Health Info',
      icon: Activity,
      exact: false,
    },
    {
      to: '/modules/digital-doctor-khana/emergency',
      label: bn ? 'জরুরি সেবা' : 'Emergency',
      icon: PhoneCall,
      exact: false,
    },
    {
      to: '/modules/digital-doctor-khana/patient',
      label: bn ? 'রোগীর ড্যাশবোর্ড' : 'Patient Hub',
      icon: UserCircle2,
      exact: false,
    },
    {
      to: '/modules/digital-doctor-khana/admin',
      label: bn ? 'অ্যাডমিন' : 'Admin',
      icon: ShieldCheck,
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
      <div className="sticky top-[68px] z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="hidden items-center gap-2 py-3 text-sm font-bold text-[#061428] xl:flex whitespace-nowrap shrink-0">
            <HeartPulse className="h-4 w-4 text-[#006A4E]" aria-hidden="true" />
            <span className="font-display">
              {bn ? 'ডিজিটাল ডাক্তার খানা' : 'Digital Doctor Khana'}
            </span>
          </div>

          <nav
            aria-label="Digital Doctor Khana sections"
            className="flex flex-1 items-center gap-1 overflow-x-auto py-2 xl:justify-end"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = isActive(tab.to, tab.exact);
              const isEmergency = tab.to.endsWith('/emergency');
              return (
                <Link
                  key={tab.to}
                  to={tab.to}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? isEmergency
                        ? 'bg-[#F42A41] text-white'
                        : 'bg-[#061428] text-white'
                      : isEmergency
                      ? 'text-[#B91C1C] hover:bg-red-50'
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
