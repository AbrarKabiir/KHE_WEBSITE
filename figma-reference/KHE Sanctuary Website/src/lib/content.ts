/* Photography supplied by the KHE community, plus one labeled conceptual image. */

const base = import.meta.env.BASE_URL
export const img = (name: string) => `${base}images/${name}.jpg`

export const IMG = {
  hero: img('bld-01'),
  buildingsOvercast: img('bld-02'),
  reflection: img('bld-03'),
  aerial: img('nat-01'),
  raincoat: img('nat-02'),
  sunRoad: img('nat-03'),
  garden: img('nat-04'),
  fieldBlue: img('nat-05'),
  bird: img('nat-06'),
  shiuli: img('nat-07'),
  sunflare: img('nat-08'),
  wallTrees: img('nat-09'),
  avenue: img('nat-10'),
  rainBike: img('nat-11'),
  goldenSky: img('nat-12'),
  sunsetField: img('nat-13'),
  festiveNight: img('nat-14'),
  moonField: img('nat-15'),
  moonTall: img('nat-16'),
  blossom: img('nat-17'),
  clouds: img('nat-18'),
  darkClouds: img('nat-19'),
  pinkSky: img('nat-20'),
  pathLight: img('nat-21'),
  sunbeam: img('nat-22'),
  storm: img('nat-23'),
  rainWalk: img('nat-24'),
  street: img('nat-25'),
  rainbow: img('nat-26'),
  mosqueGate: img('msq-01'),
  mosqueDusk: img('msq-02'),
  mosqueHall: img('msq-03'),
  fieldNight: img('ply-01'),
  fieldGoal: img('ply-02'),
  courtAerial: img('ply-03'),
  volleyball: img('ply-04'),
  goldenField: img('ply-05'),
  badmintonPoster: img('spt-01'),
  volleyNight: img('spt-02'),
  kidsTrophy: img('spt-03'),
  referees: img('spt-04'),
  cupPoster: img('spt-05'),
  turfNight: img('spt-06'),
  race: img('spt-07'),
  women: img('prg-01'),
  kidsRun: img('prg-02'),
  girlsGame: img('prg-03'),
  cans: img('prg-04'),
  sackRace: img('prg-05'),
  artWall: img('prg-06'),
  party: img('prg-07'),
  chairs: img('prg-08'),
  concert: img('prg-09'),
  sparks: img('prg-10'),
  boishakhPoster: img('prg-11'),
  tickets: img('prg-12'),
  basantaCard: img('prg-14'),
  fireLetters: img('prg-15'),
  kidsTradition: img('prg-16'),
  dance: img('prg-17'),
  rally50: img('com-01'),
  groupGreen: img('com-02'),
  tableTennis: img('com-03'),
  alpona: img('com-04'),
  nightGroup: img('com-05'),
  nightPrize: img('com-06'),
  nightAudience: img('com-07'),
  kidsMedals: img('com-08'),
  banner: img('com-09'),
  minar: img('com-10'),
  picnic: img('com-11'),
  raceStart: img('com-12'),
  groupRoad: img('com-13'),
  footballCup: img('com-14'),
  prizeElders: img('com-15'),
  meeting: img('com-16'),
  pressGate: img('com-17'),
  eid: img('com-18'),
  flood: img('com-19'),
  dhaka: img('concept-dhaka-street'),
  logoOriginal: `${base}images/khe-logo-original.png`,
  mapOriginal: img('estate-map-original'),
}

/* ----------------------------- memories ----------------------------- */

export type Memory = { src: string; title: string; room: string; caption?: string; credit?: string; ratio: 'land' | 'port' | 'wide' | 'sq' }

export const ROOMS = [
  { id: 'monsoon', title: 'The Monsoon Room', line: 'Rain on the avenue, puddles, umbrellas and the smell of wet earth.' },
  { id: 'field', title: 'The Field', line: 'Football until dusk, cricket finals, badminton under floodlights.' },
  { id: 'festivals', title: 'Festivals', line: 'Pohela Boishakh, Basanta Utsab, Eid and the turning of the year.' },
  { id: 'night', title: 'After Dark', line: 'String lights in the trees, moonrise over the grass.' },
  { id: 'together', title: 'Together', line: 'Gatherings, tributes and neighbours caring for neighbours.' },
] as const

export const MEMORIES: Memory[] = [
  { src: IMG.raincoat, title: 'Yellow raincoat', room: 'monsoon', caption: 'A monsoon afternoon on the estate road.', ratio: 'port' },
  { src: IMG.rainBike, title: 'First puddles', room: 'monsoon', caption: 'Cycling through the rain.', ratio: 'port' },
  { src: IMG.rainWalk, title: 'The long walk home', room: 'monsoon', ratio: 'port' },
  { src: IMG.rainbow, title: 'After the storm', room: 'monsoon', credit: 'R.I.P.', caption: 'A rainbow over the buildings.', ratio: 'land' },
  { src: IMG.storm, title: 'Before the rain', room: 'monsoon', ratio: 'land' },
  { src: IMG.reflection, title: 'Reflections', room: 'monsoon', credit: 'Sohan Islam', caption: 'Blue hour mirrored in rainwater.', ratio: 'land' },
  { src: IMG.fieldNight, title: 'Floodlit field', room: 'field', ratio: 'land' },
  { src: IMG.footballCup, title: 'The cup', room: 'field', caption: 'Tournament final on the central field.', ratio: 'land' },
  { src: IMG.race, title: 'The sprint', room: 'field', ratio: 'land' },
  { src: IMG.volleyNight, title: 'Volleyball, winter evenings', room: 'field', ratio: 'land' },
  { src: IMG.kidsTrophy, title: 'Young champions', room: 'field', ratio: 'land' },
  { src: IMG.pinkSky, title: 'Last light, last goal', room: 'field', ratio: 'land' },
  { src: IMG.dance, title: 'Borsho Boron 1422', room: 'festivals', caption: 'Dance performance for the Bengali New Year.', ratio: 'land' },
  { src: IMG.kidsTradition, title: 'In red and white', room: 'festivals', ratio: 'land' },
  { src: IMG.alpona, title: 'Painting the alpona', room: 'festivals', caption: 'Hand-painted alpona on the estate road.', ratio: 'wide' },
  { src: IMG.eid, title: 'Eid Jamaat', room: 'festivals', caption: 'Eid prayers beneath the shamiana.', ratio: 'land' },
  { src: IMG.girlsGame, title: 'The biscuit race', room: 'festivals', ratio: 'land' },
  { src: IMG.festiveNight, title: 'Lights in the trees', room: 'night', ratio: 'land' },
  { src: IMG.moonField, title: 'Moonrise', room: 'night', ratio: 'land' },
  { src: IMG.sparks, title: 'Sparks', room: 'night', ratio: 'land' },
  { src: IMG.courtAerial, title: 'The court from above', room: 'night', ratio: 'wide' },
  { src: IMG.fireLetters, title: 'Fire, written', room: 'night', ratio: 'land' },
  { src: IMG.eid, title: 'Prayer on the field', room: 'together', ratio: 'land' },
  { src: IMG.flood, title: 'When the water rose', room: 'together', caption: 'Residents delivering relief during a flood.', ratio: 'port' },
  { src: IMG.minar, title: 'Tribute', room: 'together', caption: "Language Martyrs' Day tribute.", ratio: 'land' },
  { src: IMG.rally50, title: 'Fifty years of independence', room: 'together', ratio: 'land' },
  { src: IMG.prizeElders, title: 'Elders and champions', room: 'together', ratio: 'land' },
  { src: IMG.groupGreen, title: 'Everyone, together', room: 'together', ratio: 'land' },
]

/* ------------------------------ helpers ------------------------------ */

export const today = new Date()
export const addDays = (n: number) => new Date(today.getTime() + n * 86400000)
/** Next occurrence of a fixed calendar date (month is 1-based). */
export const nextDate = (month: number, day: number) => {
  const d = new Date(today.getFullYear(), month - 1, day)
  if (d < today) d.setFullYear(d.getFullYear() + 1)
  return d
}
export const fmtDate = (d: Date, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  d.toLocaleDateString('en-GB', o)
export const bdt = (n: number) => `৳ ${n.toLocaleString('en-IN')}`

/* ------------------------------ notices ------------------------------ */

export type Priority = 'Urgent' | 'Important' | 'Information'
export type Notice = { id: string; title: string; category: string; priority: Priority; date: Date; excerpt: string; body: string[]; audience: string; pinned?: boolean }

export const NOTICE_CATEGORIES = ['All', 'General', 'Utilities', 'Finance', 'Maintenance', 'Events', 'Security'] as const

export const NOTICES: Notice[] = [
  {
    id: 'water-interruption',
    title: 'Scheduled water supply interruption',
    category: 'Utilities',
    priority: 'Urgent',
    date: addDays(-1),
    audience: 'Buildings 07 – 12',
    pinned: true,
    excerpt: 'Supply will pause for tank cleaning. Please store water the evening before.',
    body: [
      'The society will clean the overhead water tanks serving Buildings 07 to 12. Supply to these buildings will pause for most of the day.',
      'Please store enough water the evening before. Elderly residents who need help carrying water can contact the society office at Building 06, Flat 01.',
      'We apologise for the inconvenience and thank you for your patience.',
    ],
  },
  {
    id: 'monthly-dues',
    title: 'Monthly society dues — payment window now open',
    category: 'Finance',
    priority: 'Important',
    date: addDays(-3),
    audience: 'All residents',
    pinned: true,
    excerpt: 'Dues can be paid at the office or through the resident portal once online payments launch.',
    body: [
      'The payment window for this month’s society dues is now open. Dues include the general fund, water, development fund, building repair fund and mosque fund.',
      'Payments continue to be accepted at the society office. Online payment through the resident portal will be announced separately.',
    ],
  },
  {
    id: 'agm',
    title: 'Annual general meeting of the cooperative society',
    category: 'General',
    priority: 'Important',
    date: addDays(-6),
    audience: 'Members',
    excerpt: 'Members are invited to attend. The agenda will be shared at the society office.',
    body: ['Members of the cooperative society are invited to the annual general meeting. The agenda and venue will be displayed at the society office and on this notice board.'],
  },
  {
    id: 'fogging',
    title: 'Mosquito control fogging schedule',
    category: 'Maintenance',
    priority: 'Important',
    date: addDays(-8),
    audience: 'All buildings',
    excerpt: 'Fogging will move building by building in the early evening. Keep windows closed.',
    body: ['Fogging will take place building by building in the early evening. Please keep windows closed and keep children indoors while it passes.'],
  },
  {
    id: 'field-lights',
    title: 'Playground floodlight maintenance',
    category: 'Maintenance',
    priority: 'Information',
    date: addDays(-11),
    audience: 'All residents',
    excerpt: 'Two floodlights on the north side of the field will be replaced this week.',
    body: ['Two floodlights on the field will be replaced. Evening games may finish early on the affected days.'],
  },
  {
    id: 'basanta-volunteers',
    title: 'Volunteers needed for Basanta Utsab',
    category: 'Events',
    priority: 'Information',
    date: addDays(-13),
    audience: 'Youth and families',
    excerpt: 'Help with decorations, alpona painting and the children’s programme.',
    body: ['The youth association welcomes volunteers to help with decorations, alpona painting and the children’s programme.'],
  },
  {
    id: 'visitor-parking',
    title: 'Visitor parking reminder',
    category: 'Security',
    priority: 'Information',
    date: addDays(-17),
    audience: 'All residents',
    excerpt: 'Please register expected guests so the gate team can direct them.',
    body: ['Please register expected visitors in advance. Guests should enter through Gate 1 or Gate 2 and follow directions from the gate team.'],
  },
]

/* ------------------------------ events ------------------------------ */

export type KEvent = { id: string; title: string; date: Date | null; time: string; place: string; kind: string; img: string; text: string; dateNote?: string }

export const EVENTS: KEvent[] = [
  { id: 'victory-day', title: 'Victory Day programme', date: nextDate(12, 16), time: 'Morning', place: 'Central field', kind: 'National day', img: IMG.rally50, text: 'Flag hoisting, children’s drawing and a community gathering on the central field.' },
  { id: 'badminton', title: 'KHE Badminton Tournament', date: nextDate(12, 23), time: 'Evenings', place: 'KHE badminton court', kind: 'Sports', img: IMG.courtAerial, text: 'The winter tournament returns under the floodlights, organised by the KHE Sports Club.' },
  { id: 'new-year', title: 'Year’s end on the field', date: nextDate(12, 31), time: 'Night', place: 'Central field', kind: 'Celebration', img: IMG.festiveNight, text: 'Lights, music and a gathering of neighbours to close the year.' },
  { id: 'ekushey', title: 'Language Martyrs’ Day tribute', date: nextDate(2, 21), time: 'Dawn', place: 'Estate grounds', kind: 'National day', img: IMG.minar, text: 'A quiet tribute and floral wreaths in remembrance.' },
  { id: 'basanta', title: 'Basanta Utsab', date: nextDate(2, 14), time: 'Afternoon', place: 'Central field', kind: 'Culture', img: IMG.basantaCard, text: 'The spring festival: songs, dance and colour, by the estate youth association.' },
  { id: 'boishakh', title: 'Pohela Boishakh morning', date: nextDate(4, 14), time: 'Morning', place: 'Central field', kind: 'Culture', img: IMG.kidsTradition, text: 'Welcoming the Bengali New Year with music, alpona and traditional games.' },
  { id: 'eid', title: 'Eid Jamaat on the field', date: null, dateNote: 'Date announced after moon sighting', time: 'After sunrise', place: 'Central field', kind: 'Faith', img: IMG.eid, text: 'Eid prayers for residents on the central field, followed by greetings.' },
].sort((a, b) => (a.date?.getTime() ?? 9e15) - (b.date?.getTime() ?? 9e15))

export const ARCHIVE = [
  { year: '1984', title: 'Kallyanpur Housing Estate is established', text: 'Twelve buildings, 240 numbered flats, and the cooperative society registered as no. 234/84.', img: IMG.buildingsOvercast, kind: 'Foundation' },
  { year: '1422 BS · 2015', title: 'Borsho Boron 1422', text: 'A New Year stage, painted backdrops and dance — recorded in the community’s photographs.', img: IMG.dance, kind: 'From the archive' },
  { year: '2021', title: 'Fifty years of independence', text: 'Residents walk the estate road behind a banner celebrating fifty years of independence.', img: IMG.rally50, kind: 'From the archive' },
  { year: 'Dec 2023', title: 'KHE Badminton Tournament', text: 'Organised by the KHE Sports Club on the estate’s own badminton court.', img: IMG.badmintonPoster, kind: 'From the archive' },
  { year: '1431 BS · 2024', title: 'Borsho Boron 1431', text: 'The estate’s sports and cultural youth association welcomes the Bengali New Year.', img: IMG.boishakhPoster, kind: 'From the archive' },
  { year: '1431 BS · 2025', title: 'Basanta Baran Utsab', text: 'A spring festival invitation to the central playground.', img: IMG.basantaCard, kind: 'From the archive' },
  { year: '2026', title: 'KHE CC 2026', text: 'The road to the final: estate teams compete for the cup.', img: IMG.cupPoster, kind: 'From the archive' },
]

/* --------------------------- billing (sample) --------------------------- */
/* Line items modelled on the society’s printed monthly collection receipt. */

export const BILL_HEADS = [
  { key: 'general', label: 'General fund', amount: 1250 },
  { key: 'water', label: 'Water', amount: 1600 },
  { key: 'development', label: 'Development fund', amount: 250 },
  { key: 'repair', label: 'Building repair fund', amount: 200 },
  { key: 'mosque', label: 'Mosque fund', amount: 200 },
]
export const OPTIONAL_HEADS = ['Surcharge', 'Parking charge', 'Waste management', 'Savings fund', 'Dish line', 'Connection / reconnection', 'CCTV', 'Jummah collection', 'One-time donation', 'Miscellaneous']
export const BILL_TOTAL = BILL_HEADS.reduce((s, h) => s + h.amount, 0)

export const monthName = (offset: number) => {
  const d = new Date(today.getFullYear(), today.getMonth() + offset, 1)
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export const INVOICES = Array.from({ length: 8 }, (_, i) => {
  const status = i === 0 ? 'Due' : i === 1 ? 'Overdue' : 'Paid'
  return {
    id: `INV-${today.getFullYear()}-${String(2266 - i * 1).padStart(4, '0')}`,
    month: monthName(-i),
    amount: BILL_TOTAL + (i === 1 ? 150 : 0),
    status: status as 'Due' | 'Overdue' | 'Paid',
    paidOn: status === 'Paid' ? fmtDate(new Date(today.getFullYear(), today.getMonth() - i, 9)) : null,
    method: status === 'Paid' ? (i % 3 === 0 ? 'Office counter' : 'Office counter') : null,
  }
})
