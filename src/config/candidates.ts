/**
 * CANDIDATES CONFIG — Janmat (UP 2027 · Public Choice)
 *
 * Edit candidate names, party affiliations, ring colors, image URLs, and
 * bilingual (English / Hindi) biographical profiles in this single file.
 *
 * Rules:
 * - Party names stay in English in both EN and HI views.
 * - Photo files live in /public/images/ and are referenced as /images/<name>.jpg.
 * - If an imageUrl is empty or fails to load, the UI falls back to candidate initials.
 * - Keep profile copy neutral, factual, and identical in depth for all candidates.
 */

export type CandidateId =
  | 'akhilesh-yadav'
  | 'yogi-adityanath'
  | 'mayawati'
  | 'chandrashekhar-azad'
  | 'aradhana-misra'
  | 'asaduddin-owaisi';

export interface TimelineItem {
  year: string;
  en: string;
  hi: string;
}

export interface PhotoCredit {
  author: string;
  license: string;
  sourceUrl: string;
}

export interface CandidateConfig {
  id: CandidateId;
  name: {
    en: string;
    hi: string;
  };
  initials: string;
  party: string;
  partyShort: string;
  partyColor: string;
  imageUrl: string;
  photoCredit?: PhotoCredit;
  born: {
    en: string;
    hi: string;
  };
  currentRole: {
    en: string;
    hi: string;
  };
  about: {
    en: string;
    hi: string;
  };
  timeline: TimelineItem[];
}

export const CANDIDATES: CandidateConfig[] = [
  {
    id: 'akhilesh-yadav',
    name: {
      en: 'Akhilesh Yadav',
      hi: 'अखिलेश यादव',
    },
    initials: 'AY',
    party: 'Samajwadi Party',
    partyShort: 'SP',
    partyColor: '#ef4444',
    imageUrl: '/images/akhilesh.jpg',
    photoCredit: {
      author: 'Harshv7777',
      license: 'CC0 1.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Shri_Akhilesh_Yadav.png',
    },
    born: {
      en: '1 July 1973 · Saifai, Etawah, Uttar Pradesh',
      hi: '1 जुलाई 1973 · सैफई, इटावा, उत्तर प्रदेश',
    },
    currentRole: {
      en: 'Member of Parliament (Lok Sabha), Kannauj; National President, Samajwadi Party',
      hi: 'सांसद (लोकसभा), कन्नौज; राष्ट्रीय अध्यक्ष, Samajwadi Party',
    },
    about: {
      en: 'Akhilesh Yadav is an Indian politician and the National President of the Samajwadi Party. He served as the Chief Minister of Uttar Pradesh from 2012 to 2017 and has represented multiple Lok Sabha and Assembly constituencies in the state. He holds an engineering degree from the University of Mysore and a master’s degree in environmental engineering from the University of Sydney.',
      hi: 'अखिलेश यादव एक भारतीय राजनीतिज्ञ और Samajwadi Party के राष्ट्रीय अध्यक्ष हैं। उन्होंने 2012 से 2017 तक उत्तर प्रदेश के मुख्यमंत्री के रूप में कार्य किया और राज्य में कई लोकसभा तथा विधानसभा क्षेत्रों का प्रतिनिधित्व किया है। उन्होंने मैसूर विश्वविद्यालय से इंजीनियरिंग की स्नातक डिग्री और सिडनी विश्वविद्यालय से एनवायरनमेंटल इंजीनियरिंग में परास्नातक डिग्री प्राप्त की है।',
    },
    timeline: [
      {
        year: '2000',
        en: 'First elected to the Lok Sabha from Kannauj in a by-election',
        hi: 'कन्नौज उपचुनाव में पहली बार लोकसभा के लिए निर्वाचित हुए',
      },
      {
        year: '2009',
        en: 'Re-elected to the Lok Sabha from Kannauj and Firozabad',
        hi: 'कन्नौज और फिरोजाबाद से पुनः लोकसभा के लिए निर्वाचित हुए',
      },
      {
        year: '2012–2017',
        en: 'Served as the 20th Chief Minister of Uttar Pradesh',
        hi: 'उत्तर प्रदेश के 20वें मुख्यमंत्री के रूप में कार्य किया',
      },
      {
        year: '2017',
        en: 'Elected National President of the Samajwadi Party',
        hi: 'Samajwadi Party के राष्ट्रीय अध्यक्ष चुने गए',
      },
      {
        year: '2022–2024',
        en: 'Served as Leader of the Opposition in UP Assembly; elected MP from Kannauj in 2024',
        hi: 'उत्तर प्रदेश विधानसभा में नेता प्रतिपक्ष रहे; 2024 में कन्नौज से सांसद निर्वाचित हुए',
      },
    ],
  },
  {
    id: 'yogi-adityanath',
    name: {
      en: 'Yogi Adityanath',
      hi: 'योगी आदित्यनाथ',
    },
    initials: 'YA',
    party: 'BJP',
    partyShort: 'BJP',
    partyColor: '#f97316',
    imageUrl: '/images/yogi.jpg',
    photoCredit: {
      author: 'Government of Odisha',
      license: 'CC BY 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Niranjan_Pujari_with_Yogi_Adityanath.jpg',
    },
    born: {
      en: '5 June 1972 · Panchur, Pauri Garhwal',
      hi: '5 जून 1972 · पंचूर, पौड़ी गढ़वाल',
    },
    currentRole: {
      en: 'Chief Minister of Uttar Pradesh; MLA, Gorakhpur Urban',
      hi: 'मुख्यमंत्री, उत्तर प्रदेश; विधायक, गोरखपुर शहर',
    },
    about: {
      en: 'Yogi Adityanath is an Indian politician and monastic head of the Gorakhnath Math serving as Chief Minister of Uttar Pradesh since March 2017. Before becoming Chief Minister, he represented the Gorakhpur parliamentary constituency in the Lok Sabha for five consecutive terms beginning in 1998. He earned a bachelor’s degree in mathematics from Hemvati Nandan Bahuguna Garhwal University.',
      hi: 'योगी आदित्यनाथ एक भारतीय राजनीतिज्ञ और गोरखनाथ मठ के महंत हैं, जो मार्च 2017 से उत्तर प्रदेश के मुख्यमंत्री के रूप में कार्यरत हैं। मुख्यमंत्री बनने से पहले उन्होंने 1998 से लगातार पाँच बार लोकसभा में गोरखपुर संसदीय क्षेत्र का प्रतिनिधित्व किया। उन्होंने हेमवती नंदन बहुगुणा गढ़वाल विश्वविद्यालय से गणित में स्नातक की डिग्री प्राप्त की है।',
    },
    timeline: [
      {
        year: '1998',
        en: 'First elected to the 12th Lok Sabha from Gorakhpur at age 26',
        hi: '26 वर्ष की आयु में गोरखपुर से 12वीं लोकसभा के लिए पहली बार निर्वाचित हुए',
      },
      {
        year: '1999–2014',
        en: 'Re-elected from Gorakhpur for four consecutive Lok Sabha terms',
        hi: 'गोरखपुर से लगातार चार और लोकसभा कार्यकाल के लिए निर्वाचित हुए',
      },
      {
        year: '2017',
        en: 'Sworn in as Chief Minister of Uttar Pradesh and elected to UP Legislative Council',
        hi: 'उत्तर प्रदेश के मुख्यमंत्री पद की शपथ ली और विधान परिषद के सदस्य बने',
      },
      {
        year: '2022',
        en: 'Elected MLA from Gorakhpur Urban and sworn in for a second term as Chief Minister',
        hi: 'गोरखपुर शहर से विधायक चुने गए और दूसरी बार मुख्यमंत्री पद की शपथ ली',
      },
    ],
  },
  {
    id: 'mayawati',
    name: {
      en: 'Mayawati',
      hi: 'मायावती',
    },
    initials: 'MY',
    party: 'BSP',
    partyShort: 'BSP',
    partyColor: '#3b82f6',
    imageUrl: '/images/mayawati.jpg',
    photoCredit: {
      author: 'BSP Supremo Mayawati',
      license: 'CC BY-SA 2.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mayawati_in_2016.jpg',
    },
    born: {
      en: '15 January 1956 · New Delhi',
      hi: '15 जनवरी 1956 · नई दिल्ली',
    },
    currentRole: {
      en: 'National President, BSP',
      hi: 'राष्ट्रीय अध्यक्ष, BSP',
    },
    about: {
      en: 'Mayawati is an Indian politician who has served four separate terms as Chief Minister of Uttar Pradesh. Before entering full-time politics with the Bahujan Samaj Party in 1984, she worked as a school teacher in Delhi and completed a law degree from the University of Delhi. She has served as a member of both Houses of Parliament and the Uttar Pradesh legislature.',
      hi: 'मायावती एक भारतीय राजनीतिज्ञ हैं जिन्होंने चार अलग-अलग कार्यकालों में उत्तर प्रदेश की मुख्यमंत्री के रूप में सेवा दी है। 1984 में Bahujan Samaj Party के साथ सक्रिय राजनीति में आने से पहले उन्होंने दिल्ली में शिक्षिका के रूप में कार्य किया और दिल्ली विश्वविद्यालय से विधि (LLB) की डिग्री प्राप्त की। वे संसद के दोनों सदनों और उत्तर प्रदेश विधानमंडल की सदस्य रह चुकी हैं।',
    },
    timeline: [
      {
        year: '1989',
        en: 'First elected to the Lok Sabha from Bijnor constituency',
        hi: 'बिजनौर संसदीय क्षेत्र से पहली बार लोकसभा के लिए निर्वाचित हुईं',
      },
      {
        year: '1995',
        en: 'First took office as Chief Minister of Uttar Pradesh',
        hi: 'पहली बार उत्तर प्रदेश की मुख्यमंत्री का पदभार ग्रहण किया',
      },
      {
        year: '1997 & 2002',
        en: 'Served second and third terms as Chief Minister of Uttar Pradesh',
        hi: 'दूसरे और तीसरे कार्यकाल के लिए उत्तर प्रदेश की मुख्यमंत्री रहीं',
      },
      {
        year: '2003',
        en: 'Elected National President of the Bahujan Samaj Party',
        hi: 'Bahujan Samaj Party की राष्ट्रीय अध्यक्ष चुनी गईं',
      },
      {
        year: '2007–2012',
        en: 'Served a full five-year fourth term as Chief Minister of Uttar Pradesh',
        hi: 'चौथे कार्यकाल में पाँच वर्ष के लिए उत्तर प्रदेश की मुख्यमंत्री रहीं',
      },
    ],
  },
  {
    id: 'chandrashekhar-azad',
    name: {
      en: 'Chandrashekhar Azad',
      hi: 'चंद्रशेखर आजाद',
    },
    initials: 'CA',
    party: 'Azad Samaj Party (Kanshi Ram)',
    partyShort: 'ASP',
    partyColor: '#eab308',
    imageUrl: '/images/azad.jpg',
    photoCredit: {
      author: 'Shakeeb kpa',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Chandra_Shekhar_Azad_(Ravan).jpg',
    },
    born: {
      en: '3 December 1986 · Chhutmalpur, Saharanpur, Uttar Pradesh',
      hi: '3 दिसंबर 1986 · छुटमलपुर, सहारनपुर, उत्तर प्रदेश',
    },
    currentRole: {
      en: 'Member of Parliament (Lok Sabha), Nagina; National President, Azad Samaj Party (Kanshi Ram)',
      hi: 'सांसद (लोकसभा), नगीना; राष्ट्रीय अध्यक्ष, Azad Samaj Party (Kanshi Ram)',
    },
    about: {
      en: 'Chandrashekhar Azad is an Indian advocate, social organizer, and Member of Parliament representing Nagina in Uttar Pradesh. He co-founded the Bhim Army in 2015 and established the Azad Samaj Party (Kanshi Ram) in March 2020. He holds a bachelor’s degree in law from Hemvati Nandan Bahuguna Garhwal University.',
      hi: 'चंद्रशेखर आजाद एक भारतीय अधिवक्ता, सामाजिक कार्यकर्ता और उत्तर प्रदेश के नगीना से लोकसभा सांसद हैं। उन्होंने 2015 में भीम आर्मी की सह-स्थापना की और मार्च 2020 में Azad Samaj Party (Kanshi Ram) का गठन किया। उन्होंने हेमवती नंदन बहुगुणा गढ़वाल विश्वविद्यालय से विधि (LLB) में स्नातक की डिग्री प्राप्त की है।',
    },
    timeline: [
      {
        year: '2015',
        en: 'Co-founded the Bhim Army social organization in Saharanpur',
        hi: 'सहारनपुर में भीम आर्मी सामाजिक संगठन की सह-स्थापना की',
      },
      {
        year: '2020',
        en: 'Founded the Azad Samaj Party (Kanshi Ram)',
        hi: 'Azad Samaj Party (Kanshi Ram) की स्थापना की',
      },
      {
        year: '2022',
        en: 'Contested the Uttar Pradesh Assembly election from Gorakhpur Urban',
        hi: 'गोरखपुर शहर सीट से उत्तर प्रदेश विधानसभा चुनाव लड़ा',
      },
      {
        year: '2024',
        en: 'Elected to the 18th Lok Sabha from Nagina constituency',
        hi: 'नगीना संसदीय क्षेत्र से 18वीं लोकसभा के लिए निर्वाचित हुए',
      },
    ],
  },
  {
    id: 'aradhana-misra',
    name: {
      en: 'Aradhana Misra "Mona"',
      hi: 'आराधना मिश्रा "मोना"',
    },
    initials: 'AM',
    party: 'Indian National Congress',
    partyShort: 'INC',
    partyColor: '#0891b2',
    imageUrl: '/images/aradhana.jpg',
    photoCredit: {
      author: 'Aradhana Misra',
      license: 'CC BY 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Aradhana_Misra.png',
    },
    born: {
      en: '20 April 1974 · Pratapgarh, Uttar Pradesh',
      hi: '20 अप्रैल 1974 · प्रतापगढ़, उत्तर प्रदेश',
    },
    currentRole: {
      en: 'MLA, Rampur Khas; Leader of the Congress Legislature Party in UP',
      hi: 'विधायक, रामपुर खास; उत्तर प्रदेश विधानसभा में Indian National Congress विधायक दल की नेता',
    },
    about: {
      en: 'Aradhana Misra, widely known as Mona, is an Indian politician from the Indian National Congress representing Rampur Khas in Pratapgarh district. She has been elected to the Uttar Pradesh Legislative Assembly for three consecutive terms since 2014 and leads the Congress Legislature Party in the state. She holds an MBA degree from Lucknow University.',
      hi: 'आराधना मिश्रा, जिन्हें "मोना" के नाम से जाना जाता है, Indian National Congress की राजनीतिज्ञ हैं और प्रतापगढ़ जिले की रामपुर खास सीट का प्रतिनिधित्व करती हैं। वे 2014 से लगातार तीन बार उत्तर प्रदेश विधानसभा के लिए निर्वाचित हुई हैं और राज्य विधानसभा में कांग्रेस विधायक दल की नेता हैं। उन्होंने लखनऊ विश्वविद्यालय से MBA की डिग्री प्राप्त की है।',
    },
    timeline: [
      {
        year: '2014',
        en: 'First elected MLA from Rampur Khas in a legislative by-election',
        hi: 'विधानसभा उपचुनाव में रामपुर खास से पहली बार विधायक निर्वाचित हुईं',
      },
      {
        year: '2017',
        en: 'Re-elected to the Uttar Pradesh Legislative Assembly from Rampur Khas',
        hi: 'रामपुर खास से उत्तर प्रदेश विधानसभा के लिए पुनः निर्वाचित हुईं',
      },
      {
        year: '2019',
        en: 'Appointed Leader of the Congress Legislature Party in the UP Assembly',
        hi: 'उत्तर प्रदेश विधानसभा में कांग्रेस विधायक दल की नेता नियुक्त हुईं',
      },
      {
        year: '2022',
        en: 'Elected for a third consecutive term from Rampur Khas constituency',
        hi: 'रामपुर खास क्षेत्र से लगातार तीसरे कार्यकाल के लिए विधायक चुनी गईं',
      },
    ],
  },
  {
    id: 'asaduddin-owaisi',
    name: {
      en: 'Asaduddin Owaisi',
      hi: 'असदुद्दीन ओवैसी',
    },
    initials: 'AO',
    party: 'AIMIM',
    partyShort: 'AIMIM',
    partyColor: '#16a34a',
    imageUrl: '/images/owaisi.jpg',
    photoCredit: {
      author: 'Batthini Vinay Kumar Goud',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Asaduddin.jpg',
    },
    born: {
      en: '13 May 1969 · Hyderabad',
      hi: '13 मई 1969 · हैदराबाद',
    },
    currentRole: {
      en: 'Member of Parliament (Lok Sabha), Hyderabad; National President, AIMIM',
      hi: 'सांसद (लोकसभा), हैदराबाद; राष्ट्रीय अध्यक्ष, AIMIM',
    },
    about: {
      en: 'Asaduddin Owaisi is an Indian barrister and politician who serves as the National President of the All India Majlis-e-Ittehadul Muslimeen (AIMIM). He has represented the Hyderabad Lok Sabha constituency for five consecutive terms since 2004 after previously serving two terms as an MLA in Andhra Pradesh. He completed his legal education at Lincoln’s Inn in London.',
      hi: 'असदुद्दीन ओवैसी एक भारतीय बैरिस्टर और राजनीतिज्ञ हैं जो AIMIM के राष्ट्रीय अध्यक्ष हैं। आंध्र प्रदेश विधानसभा में दो कार्यकाल पूरे करने के बाद, वे 2004 से लगातार पाँच बार हैदराबाद लोकसभा क्षेत्र का प्रतिनिधित्व कर रहे हैं। उन्होंने लंदन के लिंकन इन से विधि की शिक्षा प्राप्त की है।',
    },
    timeline: [
      {
        year: '1994',
        en: 'First elected to the Andhra Pradesh Legislative Assembly from Charminar',
        hi: 'चारमीनार से पहली बार आंध्र प्रदेश विधानसभा के लिए निर्वाचित हुए',
      },
      {
        year: '1999',
        en: 'Re-elected to the Legislative Assembly from Charminar constituency',
        hi: 'चारमीनार विधानसभा क्षेत्र से पुनः विधायक निर्वाचित हुए',
      },
      {
        year: '2004',
        en: 'First elected to the Lok Sabha from Hyderabad parliamentary seat',
        hi: 'हैदराबाद संसदीय क्षेत्र से पहली बार लोकसभा के लिए निर्वाचित हुए',
      },
      {
        year: '2008',
        en: 'Assumed office as National President of AIMIM',
        hi: 'AIMIM के राष्ट्रीय अध्यक्ष का पदभार ग्रहण किया',
      },
      {
        year: '2009–2024',
        en: 'Re-elected to the Lok Sabha from Hyderabad across four consecutive elections',
        hi: 'लगातार चार लोकसभा चुनावों में हैदराबाद से पुनः सांसद निर्वाचित हुए',
      },
    ],
  },
];

export const CANDIDATE_MAP: Record<CandidateId, CandidateConfig> = Object.fromEntries(
  CANDIDATES.map((c) => [c.id, c])
) as Record<CandidateId, CandidateConfig>;

export const CANDIDATE_IDS: CandidateId[] = CANDIDATES.map((c) => c.id);
