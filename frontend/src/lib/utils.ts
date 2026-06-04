import { Article } from '@/types';

export function timeAgo(dateStr?: string): string {
  if (!dateStr) return 'Recently';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  ta: 'தமிழ்',
  hi: 'हिंदी',
  te: 'తెలుగు',
  ml: 'മലയാളം',
  bn: 'বাংলা',
  mr: 'मराठी',
  gu: 'ગુજરાતી',
  pa: 'ਪੰਜਾਬੀ',
};

export const LANGUAGE_FLAGS: Record<string, string> = {
  en: '🇬🇧', ta: '🇮🇳', hi: '🇮🇳', te: '🇮🇳', ml: '🇮🇳', bn: '🇮🇳',
};

export const CATEGORY_COLORS: Record<string, string> = {
  politics: '#E94560',
  technology: '#4FC3F7',
  sports: '#4CAF50',
  business: '#FF9800',
  entertainment: '#A78BFA',
  health: '#26C6DA',
  science: '#66BB6A',
  crime: '#EF5350',
  education: '#FFA726',
  environment: '#81C784',
  general: '#9BA3B2',
};

export const REGION_LABELS: Record<string, string> = {
  national: 'National',
  global: 'Global',
  tamil_nadu: 'Tamil Nadu',
  maharashtra: 'Maharashtra',
  delhi: 'Delhi',
  karnataka: 'Karnataka',
  kerala: 'Kerala',
  gujarat: 'Gujarat',
  rajasthan: 'Rajasthan',
  telangana: 'Telangana',
  west_bengal: 'West Bengal',
  uttar_pradesh: 'Uttar Pradesh',
};

export function getCategoryColor(category?: string): string {
  return CATEGORY_COLORS[category?.toLowerCase() || 'general'] || '#9BA3B2';
}

export function getLanguageLabel(lang?: string): string {
  return LANGUAGE_LABELS[lang || 'en'] || lang || 'EN';
}

export function getRegionLabel(region?: string): string {
  return REGION_LABELS[region?.toLowerCase() || 'national'] || region || 'National';
}

export function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trimEnd() + '…';
}

export const MOCK_ARTICLES: Article[] = [
  {
    id: '1',
    title: 'ISRO Successfully Launches Chandrayaan-4 Mission to Lunar Orbit',
    summary: 'India\'s space agency ISRO has achieved another milestone with the successful launch of Chandrayaan-4, marking a new era in lunar exploration and scientific research.',
    key_points: ['Chandrayaan-4 successfully entered lunar orbit', 'Mission carries advanced spectrometers for mineral mapping', 'Expected to operate for 2 years'],
    image_url: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=800',
    source_name: 'The Hindu',
    language: 'en',
    region: 'national',
    category: 'science',
    published_at: new Date(Date.now() - 3600000).toISOString(),
    is_breaking: false,
    sentiment: 'positive',
    importance_score: 0.95,
  },
  {
    id: '2',
    title: 'AI-Powered Startups in Chennai Attract ₹500 Crore Investment',
    summary: 'Chennai\'s thriving tech ecosystem witnesses unprecedented growth as venture capital firms pour ₹500 crore into artificial intelligence and machine learning startups.',
    key_points: ['10 AI startups secured funding this quarter', 'Focus on healthcare and agriculture AI', 'Government announces AI innovation hub'],
    image_url: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=800',
    source_name: 'BBC Tamil',
    language: 'ta',
    region: 'tamil_nadu',
    category: 'technology',
    published_at: new Date(Date.now() - 7200000).toISOString(),
    is_breaking: false,
    sentiment: 'positive',
    importance_score: 0.88,
  },
  {
    id: '3',
    title: 'भारत-चीन सीमा पर शांति वार्ता सफल, सेनाएं पीछे हटीं',
    summary: 'भारत और चीन के बीच हुई उच्चस्तरीय वार्ता के बाद दोनों देशों की सेनाएं सीमा से पीछे हटने पर सहमत हो गई हैं।',
    key_points: ['दोनों देशों के विदेश मंत्री की बैठक हुई', 'गलवान घाटी में शांति बहाल', 'व्यापार संबंध सामान्य होंगे'],
    image_url: 'https://images.unsplash.com/photo-1603796846097-bee99e4a601f?w=800',
    source_name: 'Amar Ujala',
    language: 'hi',
    region: 'national',
    category: 'politics',
    published_at: new Date(Date.now() - 10800000).toISOString(),
    is_breaking: true,
    sentiment: 'positive',
    importance_score: 0.92,
  },
  {
    id: '4',
    title: 'IPL 2026: Chennai Super Kings Beat Mumbai Indians in Thrilling Final',
    summary: 'In a nail-biting finish at Wankhede Stadium, Chennai Super Kings clinched the IPL 2026 title by defeating Mumbai Indians by 4 runs in the last over.',
    key_points: ['CSK won by 4 runs', 'Dhoni scored crucial 34 off 18 balls', 'Tournament saw record 1.2 billion viewers'],
    image_url: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=800',
    source_name: 'NDTV Sports',
    language: 'en',
    region: 'national',
    category: 'sports',
    published_at: new Date(Date.now() - 14400000).toISOString(),
    is_breaking: false,
    sentiment: 'positive',
    importance_score: 0.85,
  },
  {
    id: '5',
    title: 'தமிழகத்தில் மின்சாரம் இல்லாத கிராமங்களுக்கு சூரிய ஆற்றல் திட்டம்',
    summary: 'தமிழ்நாடு அரசு மின்சாரம் இல்லாத 500 கிராமங்களுக்கு சூரிய ஆற்றல் மூலம் மின்சாரம் வழங்கும் திட்டத்தை அறிவித்துள்ளது.',
    key_points: ['500 கிராமங்கள் பயனடையும்', '₹2,000 கோடி ஒதுக்கப்பட்டுள்ளது', '2027-ல் திட்டம் நிறைவடையும்'],
    image_url: 'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=800',
    source_name: 'Vikatan',
    language: 'ta',
    region: 'tamil_nadu',
    category: 'environment',
    published_at: new Date(Date.now() - 18000000).toISOString(),
    is_breaking: false,
    sentiment: 'positive',
    importance_score: 0.78,
  },
  {
    id: '6',
    title: 'Budget 2026: ₹2 Lakh Crore Allocated for Rural Infrastructure Development',
    summary: 'Finance Minister unveiled a landmark budget with unprecedented allocation for rural roads, digital connectivity, and healthcare infrastructure across India.',
    key_points: ['₹2 lakh crore for rural infrastructure', '50,000 km of new roads planned', 'Free broadband for 1 lakh villages'],
    image_url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800',
    source_name: 'Times of India',
    language: 'en',
    region: 'national',
    category: 'business',
    published_at: new Date(Date.now() - 21600000).toISOString(),
    is_breaking: false,
    sentiment: 'positive',
    importance_score: 0.90,
  },
  {
    id: '7',
    title: 'दिल्ली में वायु प्रदूषण से निपटने के लिए नई इलेक्ट्रिक बस सेवा शुरू',
    summary: 'दिल्ली सरकार ने वायु प्रदूषण को कम करने के लिए 1,000 नई इलेक्ट्रिक बसों की सेवा शुरू की है जो शहर के सभी प्रमुख मार्गों पर चलेंगी।',
    key_points: ['1,000 इलेक्ट्रिक बसें शुरू', 'सभी प्रमुख मार्गों पर उपलब्ध', 'प्रदूषण में 30% कमी का लक्ष्य'],
    image_url: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=800',
    source_name: 'NavBharat Times',
    language: 'hi',
    region: 'delhi',
    category: 'environment',
    published_at: new Date(Date.now() - 25200000).toISOString(),
    is_breaking: false,
    sentiment: 'positive',
    importance_score: 0.75,
  },
  {
    id: '8',
    title: 'Bengaluru Tech Summit 2026: AI, Quantum Computing Take Centre Stage',
    summary: 'The annual Bengaluru Tech Summit drew over 50,000 attendees with groundbreaking announcements in artificial intelligence, quantum computing, and sustainable technology.',
    key_points: ['50,000+ attendees from 80 countries', 'IBM announces quantum computing centre in Bengaluru', '₹10,000 crore in tech investments announced'],
    image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
    source_name: 'The Hindu',
    language: 'en',
    region: 'karnataka',
    category: 'technology',
    published_at: new Date(Date.now() - 28800000).toISOString(),
    is_breaking: false,
    sentiment: 'positive',
    importance_score: 0.82,
  },
];

export const MOCK_BREAKING = [
  '🚨 BREAKING: Supreme Court delivers landmark ruling on digital privacy rights',
  '🔴 BREAKING: India\'s GDP growth hits 8.2% — highest in 5 years',
  '⚡ ALERT: Cyclone warning issued for Tamil Nadu and Andhra Pradesh coasts',
];
