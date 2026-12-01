import {
  SAMPLE_AGRICULTURE_RESOURCES,
  SAMPLE_COMMUNITY_EVENTS,
  SAMPLE_COMMUNITY_POSTS,
  SAMPLE_LOCAL_SERVICES,
} from '../data/gramverseData';
import {
  PROBASHI_CORE_SERVICES,
  SAMPLE_EMBASSIES,
  TOP_8_COUNTRIES,
} from '../data/probashiData';
import {
  SAMPLE_CHAPTERS,
  SAMPLE_LESSONS,
  SAMPLE_MATERIALS,
  SAMPLE_SUBJECTS,
} from '../data/porashonaData';
import {
  fetchDoctorsDirectory,
  fetchFacilitiesDirectory,
  fetchHealthArticles,
} from './doctorKhanaRepo';
import {
  fetchCommunityPosts,
  fetchEmbassyDirectory,
  fetchLocalServices,
} from './ecosystemRepo';
import type { ModuleSlug } from '../types/database';

export type UnifiedSearchCategory =
  | 'local_service'
  | 'community'
  | 'expatriate'
  | 'learning'
  | 'doctor'
  | 'hospital_facility'
  | 'health_info';

export interface UnifiedSearchItem {
  id: string;
  module: ModuleSlug;
  category: UnifiedSearchCategory;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  metaBn: string;
  metaEn: string;
  route: string;
  keywords: string;
  isSample: boolean;
}

export async function loadUnifiedSearchIndex(): Promise<UnifiedSearchItem[]> {
  const [servicesRes, postsRes, embassiesRes, doctorsRes, facilitiesRes, articlesRes] =
    await Promise.all([
      fetchLocalServices(false).catch(() => ({ data: SAMPLE_LOCAL_SERVICES, isSample: true })),
      fetchCommunityPosts('gramverse', false).catch(() => ({
        data: SAMPLE_COMMUNITY_POSTS,
        isSample: true,
      })),
      fetchEmbassyDirectory(false).catch(() => ({ data: SAMPLE_EMBASSIES, isSample: true })),
      fetchDoctorsDirectory().catch(() => ({ doctors: [], source: 'sample' as const })),
      fetchFacilitiesDirectory().catch(() => ({ facilities: [], source: 'sample' as const })),
      fetchHealthArticles().catch(() => ({ articles: [], source: 'sample' as const })),
    ]);

  const items: UnifiedSearchItem[] = [];

  // 1. GRAMVERSE — Local Services
  for (const svc of servicesRes.data) {
    items.push({
      id: `gv-svc-${svc.id}`,
      module: 'gramverse',
      category: 'local_service',
      titleBn: svc.name.bn,
      titleEn: svc.name.en,
      subtitleBn: svc.description.bn,
      subtitleEn: svc.description.en,
      metaBn: `${svc.locationPath.bn} · ${svc.providerName}`,
      metaEn: `${svc.locationPath.en} · ${svc.providerName}`,
      route: `/modules/gramverse/services?category=${encodeURIComponent(svc.category)}`,
      keywords: `${svc.name.bn} ${svc.name.en} ${svc.locationPath.bn} ${svc.locationPath.en} ${svc.category} ${svc.providerName}`,
      isSample: svc.isSample,
    });
  }

  // 2. GRAMVERSE — Community Posts, Events & Agriculture
  for (const post of postsRes.data) {
    items.push({
      id: `gv-post-${post.id}`,
      module: 'gramverse',
      category: 'community',
      titleBn: post.title.bn,
      titleEn: post.title.en,
      subtitleBn: post.body.bn,
      subtitleEn: post.body.en,
      metaBn: `${post.locationLabel.bn} · ${post.authorLabel}`,
      metaEn: `${post.locationLabel.en} · ${post.authorLabel}`,
      route: '/modules/gramverse/community',
      keywords: `${post.title.bn} ${post.title.en} ${post.body.bn} ${post.body.en} ${post.postType}`,
      isSample: post.isSample,
    });
  }

  for (const ev of SAMPLE_COMMUNITY_EVENTS) {
    items.push({
      id: `gv-ev-${ev.id}`,
      module: 'gramverse',
      category: 'community',
      titleBn: ev.title.bn,
      titleEn: ev.title.en,
      subtitleBn: ev.description.bn,
      subtitleEn: ev.description.en,
      metaBn: `${ev.venue.bn} · ${ev.eventDate}`,
      metaEn: `${ev.venue.en} · ${ev.eventDate}`,
      route: '/modules/gramverse/community',
      keywords: `${ev.title.bn} ${ev.title.en} ${ev.venue.bn} ${ev.venue.en} event`,
      isSample: ev.isSample,
    });
  }

  for (const ag of SAMPLE_AGRICULTURE_RESOURCES) {
    items.push({
      id: `gv-ag-${ag.id}`,
      module: 'gramverse',
      category: 'local_service',
      titleBn: ag.title.bn,
      titleEn: ag.title.en,
      subtitleBn: ag.summary.bn,
      subtitleEn: ag.summary.en,
      metaBn: ag.sourceLabel.bn,
      metaEn: ag.sourceLabel.en,
      route: '/modules/gramverse/agriculture',
      keywords: `${ag.title.bn} ${ag.title.en} ${ag.summary.bn} ${ag.summary.en} agriculture crop farming`,
      isSample: ag.isSample,
    });
  }

  // 3. Probashi Connect — Countries, Embassies, Core Service Guides
  for (const country of TOP_8_COUNTRIES) {
    items.push({
      id: `pc-country-${country.code}`,
      module: 'probashi-connect',
      category: 'expatriate',
      titleBn: `${country.name.bn} — প্রবাসী গাইড`,
      titleEn: `${country.name.en} — Expatriate Hub`,
      subtitleBn: country.overview.bn,
      subtitleEn: country.overview.en,
      metaBn: `${country.region.bn} · মুদ্রা: ${country.currencyCode}`,
      metaEn: `${country.region.en} · Currency: ${country.currencyCode}`,
      route: `/modules/probashi-connect/country/${country.code}`,
      keywords: `${country.name.bn} ${country.name.en} ${country.iso} ${country.currencyCode} visa passport remittance`,
      isSample: country.isSample,
    });
  }

  for (const emb of embassiesRes.data) {
    items.push({
      id: `pc-emb-${emb.id}`,
      module: 'probashi-connect',
      category: 'expatriate',
      titleBn: emb.missionName.bn,
      titleEn: emb.missionName.en,
      subtitleBn: emb.addressGuidance.bn,
      subtitleEn: emb.addressGuidance.en,
      metaBn: `${emb.city.bn} · ${emb.serviceHours.bn}`,
      metaEn: `${emb.city.en} · ${emb.serviceHours.en}`,
      route: `/modules/probashi-connect/country/${emb.countryCode}`,
      keywords: `${emb.missionName.bn} ${emb.missionName.en} ${emb.city.bn} ${emb.city.en} embassy consulate`,
      isSample: emb.isSample,
    });
  }

  for (const guide of PROBASHI_CORE_SERVICES) {
    items.push({
      id: `pc-guide-${guide.id}`,
      module: 'probashi-connect',
      category: 'expatriate',
      titleBn: guide.title.bn,
      titleEn: guide.title.en,
      subtitleBn: guide.summary.bn,
      subtitleEn: guide.summary.en,
      metaBn: 'প্রবাসী সেবা নির্দেশিকা',
      metaEn: 'Expatriate Informational Guide',
      route: guide.relatedRoute || '/modules/probashi-connect/services',
      keywords: `${guide.title.bn} ${guide.title.en} ${guide.summary.bn} ${guide.summary.en} probashi`,
      isSample: false,
    });
  }

  // 4. PORASHONA 360 — Subjects, Chapters, Lessons, Study Materials
  for (const subj of SAMPLE_SUBJECTS) {
    items.push({
      id: `p360-subj-${subj.id}`,
      module: 'porashona-360',
      category: 'learning',
      titleBn: subj.name_bn,
      titleEn: subj.name_en,
      subtitleBn: subj.description_bn,
      subtitleEn: subj.description_en,
      metaBn: `বিষয় কোড: ${subj.code}`,
      metaEn: `Subject Code: ${subj.code}`,
      route: '/modules/porashona-360/subjects',
      keywords: `${subj.name_bn} ${subj.name_en} ${subj.description_bn} ${subj.description_en} ${subj.code}`,
      isSample: subj.is_sample,
    });
  }

  for (const ch of SAMPLE_CHAPTERS) {
    items.push({
      id: `p360-ch-${ch.id}`,
      module: 'porashona-360',
      category: 'learning',
      titleBn: `অধ্যায় ${ch.chapter_number}: ${ch.title_bn}`,
      titleEn: `Chapter ${ch.chapter_number}: ${ch.title_en}`,
      subtitleBn: ch.summary_bn,
      subtitleEn: ch.summary_en,
      metaBn: `আনুমানিক ${ch.estimated_minutes} মিনিট`,
      metaEn: `Est. ${ch.estimated_minutes} min study`,
      route: '/modules/porashona-360/subjects',
      keywords: `${ch.title_bn} ${ch.title_en} ${ch.summary_bn} ${ch.summary_en} chapter lesson`,
      isSample: ch.is_sample,
    });
  }

  for (const les of SAMPLE_LESSONS) {
    items.push({
      id: `p360-les-${les.id}`,
      module: 'porashona-360',
      category: 'learning',
      titleBn: les.title_bn,
      titleEn: les.title_en,
      subtitleBn: les.content_bn.slice(0, 140),
      subtitleEn: les.content_en.slice(0, 140),
      metaBn: `পাঠ · ${les.duration_minutes} মিনিট`,
      metaEn: `Lesson · ${les.duration_minutes} min`,
      route: '/modules/porashona-360/subjects',
      keywords: `${les.title_bn} ${les.title_en} ${les.content_bn} ${les.content_en}`,
      isSample: les.is_sample,
    });
  }

  for (const mat of SAMPLE_MATERIALS) {
    items.push({
      id: `p360-mat-${mat.id}`,
      module: 'porashona-360',
      category: 'learning',
      titleBn: mat.title_bn,
      titleEn: mat.title_en,
      subtitleBn: mat.description_bn,
      subtitleEn: mat.description_en,
      metaBn: `স্টাডি ম্যাটেরিয়াল · ${mat.material_type}`,
      metaEn: `Study Material · ${mat.material_type}`,
      route: '/modules/porashona-360/subjects',
      keywords: `${mat.title_bn} ${mat.title_en} ${mat.description_bn} ${mat.description_en} notes study`,
      isSample: mat.is_sample,
    });
  }

  // 5. Digital Doctor Khana — Doctors, Facilities, Health Articles
  for (const doc of doctorsRes.doctors) {
    items.push({
      id: `ddk-doc-${doc.id}`,
      module: 'digital-doctor-khana',
      category: 'doctor',
      titleBn: doc.full_name_bn,
      titleEn: doc.full_name_en,
      subtitleBn: `${doc.specialty_bn} · ${doc.primary_facility_bn}`,
      subtitleEn: `${doc.specialty_en} · ${doc.primary_facility_en}`,
      metaBn: `${doc.district}, ${doc.division} · ${
        doc.verification_status === 'verified' ? 'যাচাইকৃত' : 'অযাচাইকৃত / নমুনা'
      }`,
      metaEn: `${doc.district}, ${doc.division} · ${
        doc.verification_status === 'verified' ? 'Verified' : 'Unverified / Sample'
      }`,
      route: `/modules/digital-doctor-khana/doctors?q=${encodeURIComponent(doc.full_name_en)}`,
      keywords: `${doc.full_name_bn} ${doc.full_name_en} ${doc.specialty_bn} ${doc.specialty_en} ${doc.district} ${doc.division} ${doc.primary_facility_en} doctor`,
      isSample: doc.is_sample,
    });
  }

  for (const fac of facilitiesRes.facilities) {
    items.push({
      id: `ddk-fac-${fac.id}`,
      module: 'digital-doctor-khana',
      category: 'hospital_facility',
      titleBn: fac.name_bn,
      titleEn: fac.name_en,
      subtitleBn: fac.address_bn,
      subtitleEn: fac.address_en,
      metaBn: `${fac.district}, ${fac.division} · ${fac.category.replace('_', ' ')}`,
      metaEn: `${fac.district}, ${fac.division} · ${fac.category.replace('_', ' ')}`,
      route: `/modules/digital-doctor-khana/facilities?category=${encodeURIComponent(fac.category)}`,
      keywords: `${fac.name_bn} ${fac.name_en} ${fac.address_bn} ${fac.address_en} ${fac.district} ${fac.division} ${fac.category} ${fac.services_en.join(' ')}`,
      isSample: fac.is_sample,
    });
  }

  for (const art of articlesRes.articles) {
    items.push({
      id: `ddk-art-${art.id}`,
      module: 'digital-doctor-khana',
      category: 'health_info',
      titleBn: art.title_bn,
      titleEn: art.title_en,
      subtitleBn: art.summary_bn,
      subtitleEn: art.summary_en,
      metaBn: `উৎস: ${art.source_organization} · ${art.reviewed_date}`,
      metaEn: `Source: ${art.source_organization} · ${art.reviewed_date}`,
      route: '/modules/digital-doctor-khana/health-info',
      keywords: `${art.title_bn} ${art.title_en} ${art.summary_bn} ${art.summary_en} ${art.source_organization} health`,
      isSample: art.is_sample,
    });
  }

  return items;
}
