export type RegionId =
  | 'Paschim UP'
  | 'Rohilkhand'
  | 'Braj'
  | 'Awadh'
  | 'Bundelkhand'
  | 'Purvanchal';

export interface DistrictMeta {
  name: string;
  hi: string;
  slug: string;
  region: RegionId;
}

export const REGIONS: { id: RegionId; en: string; hi: string }[] = [
  { id: 'Paschim UP', en: 'Paschim UP', hi: 'पश्चिम यूपी' },
  { id: 'Rohilkhand', en: 'Rohilkhand', hi: 'रोहिलखंड' },
  { id: 'Braj', en: 'Braj', hi: 'ब्रज' },
  { id: 'Awadh', en: 'Awadh', hi: 'अवध' },
  { id: 'Bundelkhand', en: 'Bundelkhand', hi: 'बुंदेलखंड' },
  { id: 'Purvanchal', en: 'Purvanchal', hi: 'पूर्वांचल' },
];

const REGION_DISTRICTS: Record<RegionId, { name: string; hi: string }[]> = {
  'Paschim UP': [
    { name: 'Saharanpur', hi: 'सहारनपुर' },
    { name: 'Shamli', hi: 'शामली' },
    { name: 'Muzaffarnagar', hi: 'मुजफ्फरनगर' },
    { name: 'Meerut', hi: 'मेरठ' },
    { name: 'Baghpat', hi: 'बागपत' },
    { name: 'Ghaziabad', hi: 'गाजियाबाद' },
    { name: 'Hapur', hi: 'हापुड़' },
    { name: 'Gautam Buddha Nagar', hi: 'गौतम बुद्ध नगर' },
    { name: 'Bulandshahr', hi: 'बुलंदशहर' },
    { name: 'Farrukhabad', hi: 'फर्रुखाबाद' },
    { name: 'Etawah', hi: 'इटावा' },
    { name: 'Auraiya', hi: 'औरैया' },
  ],
  Rohilkhand: [
    { name: 'Bijnor', hi: 'बिजनौर' },
    { name: 'Moradabad', hi: 'मुरादाबाद' },
    { name: 'Sambhal', hi: 'संभल' },
    { name: 'Rampur', hi: 'रामपुर' },
    { name: 'Amroha', hi: 'अमरोहा' },
    { name: 'Budaun', hi: 'बदायूं' },
    { name: 'Bareilly', hi: 'बरेली' },
    { name: 'Pilibhit', hi: 'पीलीभीत' },
    { name: 'Shahjahanpur', hi: 'शाहजहांपुर' },
  ],
  Braj: [
    { name: 'Aligarh', hi: 'अलीगढ़' },
    { name: 'Hathras', hi: 'हाथरस' },
    { name: 'Mathura', hi: 'मथुरा' },
    { name: 'Agra', hi: 'आगरा' },
    { name: 'Firozabad', hi: 'फिरोजाबाद' },
    { name: 'Kasganj', hi: 'कासगंज' },
    { name: 'Etah', hi: 'एटा' },
    { name: 'Mainpuri', hi: 'मैनपुरी' },
  ],
  Awadh: [
    { name: 'Lakhimpur Kheri', hi: 'लखीमपुर खीरी' },
    { name: 'Sitapur', hi: 'सीतापुर' },
    { name: 'Hardoi', hi: 'हरदोई' },
    { name: 'Unnao', hi: 'उन्नाव' },
    { name: 'Lucknow', hi: 'लखनऊ' },
    { name: 'Rae Bareli', hi: 'रायबरेली' },
    { name: 'Amethi', hi: 'अमेठी' },
    { name: 'Sultanpur', hi: 'सुल्तानपुर' },
    { name: 'Kannauj', hi: 'कन्नौज' },
    { name: 'Kanpur Dehat', hi: 'कानपुर देहात' },
    { name: 'Kanpur Nagar', hi: 'कानपुर नगर' },
    { name: 'Pratapgarh', hi: 'प्रतापगढ़' },
    { name: 'Barabanki', hi: 'बाराबंकी' },
    { name: 'Ayodhya', hi: 'अयोध्या' },
    { name: 'Ambedkar Nagar', hi: 'अंबेडकर नगर' },
    { name: 'Bahraich', hi: 'बहराइच' },
    { name: 'Shravasti', hi: 'श्रावस्ती' },
    { name: 'Balrampur', hi: 'बलरामपुर' },
    { name: 'Gonda', hi: 'गोंडा' },
  ],
  Bundelkhand: [
    { name: 'Jalaun', hi: 'जालौन' },
    { name: 'Jhansi', hi: 'झांसी' },
    { name: 'Lalitpur', hi: 'ललितपुर' },
    { name: 'Hamirpur', hi: 'हमीरपुर' },
    { name: 'Mahoba', hi: 'महोबा' },
    { name: 'Banda', hi: 'बांदा' },
    { name: 'Chitrakoot', hi: 'चित्रकूट' },
  ],
  Purvanchal: [
    { name: 'Fatehpur', hi: 'फतेहपुर' },
    { name: 'Kaushambi', hi: 'कौशांबी' },
    { name: 'Prayagraj', hi: 'प्रयागराज' },
    { name: 'Siddharthnagar', hi: 'सिद्धार्थनगर' },
    { name: 'Basti', hi: 'बस्ती' },
    { name: 'Sant Kabir Nagar', hi: 'संत कबीर नगर' },
    { name: 'Maharajganj', hi: 'महाराजगंज' },
    { name: 'Gorakhpur', hi: 'गोरखपुर' },
    { name: 'Kushinagar', hi: 'कुशीनगर' },
    { name: 'Deoria', hi: 'देवरिया' },
    { name: 'Azamgarh', hi: 'आजमगढ़' },
    { name: 'Mau', hi: 'मऊ' },
    { name: 'Ballia', hi: 'बलिया' },
    { name: 'Jaunpur', hi: 'जौनपुर' },
    { name: 'Ghazipur', hi: 'गाजीपुर' },
    { name: 'Chandauli', hi: 'चंदौली' },
    { name: 'Varanasi', hi: 'वाराणसी' },
    { name: 'Bhadohi', hi: 'भदोही' },
    { name: 'Mirzapur', hi: 'मिर्जापुर' },
    { name: 'Sonbhadra', hi: 'सोनभद्र' },
  ],
};

export function districtToSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const DISTRICTS: DistrictMeta[] = (
  Object.entries(REGION_DISTRICTS) as [RegionId, { name: string; hi: string }[]][]
)
  .flatMap(([region, list]) =>
    list.map((d) => ({
      name: d.name,
      hi: d.hi,
      slug: districtToSlug(d.name),
      region,
    }))
  )
  .sort((a, b) => a.name.localeCompare(b.name));

export const DISTRICT_BY_NAME: Record<string, DistrictMeta> = Object.fromEntries(
  DISTRICTS.map((d) => [d.name.toLowerCase(), d])
);

export const DISTRICT_BY_SLUG: Record<string, DistrictMeta> = Object.fromEntries(
  DISTRICTS.map((d) => [d.slug, d])
);

export function findDistrict(nameOrSlug: string): DistrictMeta | undefined {
  const key = nameOrSlug.trim().toLowerCase();
  return DISTRICT_BY_NAME[key] ?? DISTRICT_BY_SLUG[districtToSlug(key)];
}
