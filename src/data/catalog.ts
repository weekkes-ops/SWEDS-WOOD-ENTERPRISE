export type Division = 'Home Furniture' | 'Office Furniture';

export type HomeCategory =
  | 'Bed'
  | 'Dining'
  | 'Living Rooms'
  | "Outdoor Furniture's"
  | 'Decorations';

export type OfficeCategory =
  | 'Desks'
  | 'Chairs'
  | 'Conference Tables'
  | 'Workstation'
  | 'Cabinets'
  | 'Reception Chairs'
  | 'Reception Tables';

export type Category = HomeCategory | OfficeCategory;

export type TimberFinish =
  | 'Natural White Oak'
  | 'Smoked Walnut'
  | 'Golden Teak'
  | 'Ebonized Ash';

export type ElevationType =
  | 'bed'
  | 'dining'
  | 'living'
  | 'outdoor'
  | 'decorations'
  | 'desk'
  | 'chair'
  | 'conference'
  | 'workstation'
  | 'cabinet'
  | 'reception-chair'
  | 'reception-table';

export interface FurnitureItem {
  id: string;
  sku: string;
  name: string;
  division: Division;
  category: Category;
  guidePrice: number;
  dimensions: string;
  leadTime: string;
  materials: string;
  description: string;
  finishes: TimberFinish[];
  image?: string;
  elevationType: ElevationType;
  availabilityTag?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  deliverables: string;
  turnaround: string;
  priceNote: string;
  imageUrl: string;
}

export const HOME_CATEGORIES: HomeCategory[] = [
  'Bed',
  'Dining',
  'Living Rooms',
  "Outdoor Furniture's",
  'Decorations',
];

export const OFFICE_CATEGORIES: OfficeCategory[] = [
  'Desks',
  'Chairs',
  'Conference Tables',
  'Workstation',
  'Cabinets',
  'Reception Chairs',
  'Reception Tables',
];

export const ALL_CATEGORIES: Category[] = [
  ...HOME_CATEGORIES,
  ...OFFICE_CATEGORIES,
];

export const ALL_TIMBER_FINISHES: TimberFinish[] = [
  'Natural White Oak',
  'Smoked Walnut',
  'Golden Teak',
  'Ebonized Ash',
];

export const CATEGORY_TO_ELEVATION: Record<Category, ElevationType> = {
  Bed: 'bed',
  Dining: 'dining',
  'Living Rooms': 'living',
  "Outdoor Furniture's": 'outdoor',
  Decorations: 'decorations',
  Desks: 'desk',
  Chairs: 'chair',
  'Conference Tables': 'conference',
  Workstation: 'workstation',
  Cabinets: 'cabinet',
  'Reception Chairs': 'reception-chair',
  'Reception Tables': 'reception-table',
};

export const TIMBER_FINISH_SWATCHES: Record<
  TimberFinish,
  {hex: string; grain: string; note: string}
> = {
  'Natural White Oak': {
    hex: '#CBB18D',
    grain: '#A88C65',
    note: 'Matte waterborne hardwax oil',
  },
  'Smoked Walnut': {
    hex: '#6B4C35',
    grain: '#4E3422',
    note: 'Hand-rubbed satin tung finish',
  },
  'Golden Teak': {
    hex: '#9E7342',
    grain: '#7A542B',
    note: 'Weather-sealed natural teak oil',
  },
  'Ebonized Ash': {
    hex: '#2C2A27',
    grain: '#1A1917',
    note: 'Open-pore charcoal stain',
  },
};

export const SHOWCASE_IMAGES = {
  hero: '/src/assets/images/hero_sweds_showroom_1797430419486.jpg',
  homeBed: '/src/assets/images/home_bed_showcase_1797430419265.jpg',
  homeLivingOutdoor: '/src/assets/images/home_living_outdoor_1797430419544.jpg',
  homeOutdoorTeak: '/src/assets/images/home_outdoor_teak_1797431012159.jpg',
  homeDecorations: '/src/assets/images/home_decorations_showcase_1797431013490.jpg',
  officeDeskChair: '/src/assets/images/office_desk_chair_1797430419143.jpg',
  officeErgonomicChair: '/src/assets/images/office_ergonomic_chair_1797431011420.jpg',
  officeConferenceWorkstation:
    '/src/assets/images/office_conference_workstation_black_1797443285066.jpg',
  officeCabinetsCredenza: '/src/assets/images/office_cabinets_credenza_1797431013935.jpg',
  officeReceptionCabinet:
    '/src/assets/images/office_reception_cabinet_1797430420476.jpg',
  serviceJoinery: '/src/assets/images/service_bespoke_joinery_1797431012061.jpg',
  serviceFitout: '/src/assets/images/service_office_fitout_black_1797443285488.jpg',
} as const;

export const STUDIO_IMAGE_PRESETS: Array<{label: string; url: string}> = [
  {label: 'Dining Table & Showroom', url: SHOWCASE_IMAGES.hero},
  {label: 'Solid Walnut Platform Bed', url: SHOWCASE_IMAGES.homeBed},
  {label: 'Oak Living Room & Terrace', url: SHOWCASE_IMAGES.homeLivingOutdoor},
  {label: 'Outdoor Teak Lounge & Bench', url: SHOWCASE_IMAGES.homeOutdoorTeak},
  {label: 'Timber Mirror & Pedestal Decor', url: SHOWCASE_IMAGES.homeDecorations},
  {label: 'Executive Hardwood Desk', url: SHOWCASE_IMAGES.officeDeskChair},
  {label: 'Ergonomic Bentwood Task Chair', url: SHOWCASE_IMAGES.officeErgonomicChair},
  {label: 'Boardroom & Workstations', url: SHOWCASE_IMAGES.officeConferenceWorkstation},
  {label: 'Oak Credenza & File Cabinet', url: SHOWCASE_IMAGES.officeCabinetsCredenza},
  {label: 'Fluted Reception & Lounge Chairs', url: SHOWCASE_IMAGES.officeReceptionCabinet},
  {label: 'Bespoke Carpentry Workshop', url: SHOWCASE_IMAGES.serviceJoinery},
  {label: 'Finish Samples & Fit-Out Plans', url: SHOWCASE_IMAGES.serviceFitout},
];

export const CATALOG_ITEMS: FurnitureItem[] = [
  // HOME FURNITURE
  {
    id: 'swe-bed-01',
    sku: 'SWE-HB-101',
    name: 'Krona Solid Joinery Platform Bed',
    division: 'Home Furniture',
    category: 'Bed',
    guidePrice: 1850,
    dimensions: '215 × 190 × 92 cm',
    leadTime: '3–4 Weeks',
    materials: 'Kiln-dried solid hardwood, mortise-and-tenon corner joinery',
    description:
      'Low-profile architectural bed frame engineered with interlocking wedged corner joints, silent slatted base support, and recessed headboard backrest.',
    finishes: ['Smoked Walnut', 'Natural White Oak', 'Ebonized Ash'],
    image: SHOWCASE_IMAGES.homeBed,
    elevationType: 'bed',
    availabilityTag: 'Made to Order',
  },
  {
    id: 'swe-din-01',
    sku: 'SWE-HD-204',
    name: 'Nordic Plank Dining Table & Armchairs',
    division: 'Home Furniture',
    category: 'Dining',
    guidePrice: 2400,
    dimensions: '240 × 100 × 75 cm',
    leadTime: '3–4 Weeks',
    materials: 'Full-stave solid European oak, sculpted spindle-free arms',
    description:
      'Generously proportioned six-to-eight seater dining table featuring bevelled underside rails and matched sculpted dining armchairs.',
    finishes: ['Natural White Oak', 'Smoked Walnut', 'Golden Teak'],
    image: SHOWCASE_IMAGES.hero,
    elevationType: 'dining',
    availabilityTag: 'Signature Piece',
  },
  {
    id: 'swe-liv-01',
    sku: 'SWE-HL-302',
    name: 'Vester Timber Frame Sofa & Block Table',
    division: 'Home Furniture',
    category: 'Living Rooms',
    guidePrice: 2950,
    dimensions: '228 × 94 × 78 cm',
    leadTime: '4 Weeks',
    materials: 'Solid oak exposed cradle frame, Belgian linen upholstery',
    description:
      'Architectural living room centerpiece pairing an exposed timber cradle sofa with a monolithic solid-block coffee table.',
    finishes: ['Natural White Oak', 'Smoked Walnut'],
    image: SHOWCASE_IMAGES.homeLivingOutdoor,
    elevationType: 'living',
    availabilityTag: 'In Showroom',
  },
  {
    id: 'swe-out-01',
    sku: 'SWE-HO-405',
    name: 'Veranda Weather-Treated Teak Set',
    division: 'Home Furniture',
    category: "Outdoor Furniture's",
    guidePrice: 2150,
    dimensions: '210 × 86 × 74 cm',
    leadTime: '3 Weeks',
    materials: 'Grade-A plantation teak, quick-dry outdoor canvas cushions',
    description:
      'UV-stabilized and rain-resilient terrace dining bench and lounge seating crafted with slatted drainage bases and marine-grade joinery.',
    finishes: ['Golden Teak', 'Natural White Oak'],
    image: SHOWCASE_IMAGES.homeOutdoorTeak,
    elevationType: 'outdoor',
    availabilityTag: 'All-Weather',
  },
  {
    id: 'swe-dec-01',
    sku: 'SWE-HA-508',
    name: 'Arched Walnut Mirror & Fluted Plinth',
    division: 'Home Furniture',
    category: 'Decorations',
    guidePrice: 540,
    dimensions: '90 × 120 × 6 cm',
    leadTime: '1–2 Weeks',
    materials: 'Hand-lathed solid hardwood, fluted oak plinth, low-iron mirror',
    description:
      'Sculptural arched wall mirrors, solid wood fluted display pedestals, and hand-turned walnut vessels carved to anchor architectural interiors.',
    finishes: ['Smoked Walnut', 'Natural White Oak', 'Ebonized Ash'],
    image: SHOWCASE_IMAGES.homeDecorations,
    elevationType: 'decorations',
    availabilityTag: 'Ready to Ship',
  },

  // OFFICE FURNITURE
  {
    id: 'swe-dsk-01',
    sku: 'SWE-OD-601',
    name: 'Monolith Executive Writing Desk',
    division: 'Office Furniture',
    category: 'Desks',
    guidePrice: 2650,
    dimensions: '200 × 90 × 75 cm',
    leadTime: '3–4 Weeks',
    materials: 'Solid walnut slab top, brass cable grommet, twin pedestal legs',
    description:
      'Executive work desk integrating concealed vertical cable routing through twin timber monolith legs and soft-close pencil drawers.',
    finishes: ['Smoked Walnut', 'Natural White Oak', 'Ebonized Ash'],
    image: SHOWCASE_IMAGES.officeDeskChair,
    elevationType: 'desk',
    availabilityTag: 'Executive Line',
  },
  {
    id: 'swe-chr-01',
    sku: 'SWE-OC-614',
    name: 'Bentwood Ergonomic Task Chair',
    division: 'Office Furniture',
    category: 'Chairs',
    guidePrice: 920,
    dimensions: '64 × 62 × 112 cm',
    leadTime: '2 Weeks',
    materials: 'Molded walnut shell, full-grain leather pad, brushed aluminum base',
    description:
      'Synchronized tilt lumbar support engineered inside a sculpted timber shell for full-day studio and executive posture.',
    finishes: ['Smoked Walnut', 'Ebonized Ash', 'Natural White Oak'],
    image: SHOWCASE_IMAGES.officeErgonomicChair,
    elevationType: 'chair',
    availabilityTag: 'Ergonomic Spec',
  },
  {
    id: 'swe-cnf-01',
    sku: 'SWE-OT-702',
    name: 'Boardroom 12-Seater Conference Table',
    division: 'Office Furniture',
    category: 'Conference Tables',
    guidePrice: 5800,
    dimensions: '420 × 135 × 76 cm',
    leadTime: '4–6 Weeks',
    materials: 'Book-matched hardwood planks, flush anodized power & HDMI wells',
    description:
      'Full-length architectural conference table built for executive boardrooms with silent flush power boxes and under-table wire channels.',
    finishes: ['Natural White Oak', 'Smoked Walnut', 'Golden Teak'],
    image: SHOWCASE_IMAGES.officeConferenceWorkstation,
    elevationType: 'conference',
    availabilityTag: 'Custom Sizing',
  },
  {
    id: 'swe-wks-01',
    sku: 'SWE-OW-718',
    name: 'Modular 4-Bay Acoustic Workstation',
    division: 'Office Furniture',
    category: 'Workstation',
    guidePrice: 3400,
    dimensions: '320 × 150 × 115 cm',
    leadTime: '3–4 Weeks',
    materials: 'Veneered oak worktops, acoustic felt-lined timber privacy screens',
    description:
      'Scalable multi-person desk cluster with integrated power spine, acoustic desk dividers, and under-desk CPU/cable trays.',
    finishes: ['Natural White Oak', 'Smoked Walnut'],
    image: SHOWCASE_IMAGES.officeConferenceWorkstation,
    elevationType: 'workstation',
    availabilityTag: 'Bulk Contract',
  },
  {
    id: 'swe-cab-01',
    sku: 'SWE-OS-803',
    name: 'Continuous-Grain Oak Lateral Cabinet',
    division: 'Office Furniture',
    category: 'Cabinets',
    guidePrice: 1720,
    dimensions: '180 × 48 × 74 cm',
    leadTime: '3 Weeks',
    materials: 'Continuous grain oak fronts, recessed shadow pulls, central lock',
    description:
      'Flush-fronted executive storage cabinet combining lockable lateral suspension filing with adjustable archival shelving.',
    finishes: ['Natural White Oak', 'Smoked Walnut', 'Ebonized Ash'],
    image: SHOWCASE_IMAGES.officeCabinetsCredenza,
    elevationType: 'cabinet',
    availabilityTag: 'Lockable Storage',
  },
  {
    id: 'swe-rcc-01',
    sku: 'SWE-OR-901',
    name: 'Solvay Timber & Bouclé Reception Chairs',
    division: 'Office Furniture',
    category: 'Reception Chairs',
    guidePrice: 890,
    dimensions: '76 × 74 × 76 cm',
    leadTime: '2–3 Weeks',
    materials: 'Sculpted hardwood sled frame, contract-grade bouclé or leather',
    description:
      'Welcoming low-slung lobby seating designed for high-traffic corporate foyers, hospitality lounges, and waiting suites.',
    finishes: ['Smoked Walnut', 'Natural White Oak', 'Golden Teak'],
    image: SHOWCASE_IMAGES.officeReceptionCabinet,
    elevationType: 'reception-chair',
    availabilityTag: 'Contract Rated',
  },
  {
    id: 'swe-rct-01',
    sku: 'SWE-OR-910',
    name: 'Fluted Hardwood Reception Counter Table',
    division: 'Office Furniture',
    category: 'Reception Tables',
    guidePrice: 3650,
    dimensions: '260 × 75 × 108 cm',
    leadTime: '4–5 Weeks',
    materials: 'Vertical fluted solid oak slats, honed stone transaction ledge',
    description:
      'Statement front-of-house reception counter featuring concealed dual-person transaction workspace and acoustic slat cladding.',
    finishes: ['Natural White Oak', 'Smoked Walnut', 'Ebonized Ash'],
    image: SHOWCASE_IMAGES.officeReceptionCabinet,
    elevationType: 'reception-table',
    availabilityTag: 'Bespoke Front Desk',
  },
];

export const STARTER_SERVICES: ServiceItem[] = [
  {
    id: 'svc-bespoke-carpentry',
    title: 'Bespoke Carpentry & Custom Sizing',
    category: 'Custom Production',
    summary:
      'Made-to-measure residential and contract furniture tailored to your floor plan, timber species, and architectural joinery specifications.',
    deliverables:
      'Shop drawings, timber sample box, kiln-dried fabrication, hand-oil finishing',
    turnaround: '2–5 Weeks',
    priceNote: 'Quoted per specification',
    imageUrl: SHOWCASE_IMAGES.serviceJoinery,
  },
  {
    id: 'svc-office-fitout',
    title: 'Corporate Office Fit-Out & Space Planning',
    category: 'Commercial Turnkey',
    summary:
      'End-to-end furnishing packages for executive suites, boardrooms, multi-bay workstations, cabinets, and reception lobbies.',
    deliverables:
      'Space layout schedule, finish & upholstery curation, cable integration, turnkey installation',
    turnaround: '3–6 Weeks',
    priceNote: 'Quotation upon inquiry',
    imageUrl: SHOWCASE_IMAGES.serviceFitout,
  },
  {
    id: 'svc-delivery-install',
    title: 'White-Glove Delivery & Site Installation',
    category: 'Logistics & Assembly',
    summary:
      'Scheduled delivery, on-site assembly of multi-piece conference tables and workstations, leveling, and packaging removal.',
    deliverables:
      'Site survey, protected transit, precision leveling, post-install walkthrough',
    turnaround: 'Scheduled to handover',
    priceNote: 'Quotation upon inquiry',
    imageUrl: SHOWCASE_IMAGES.officeConferenceWorkstation,
  },
  {
    id: 'svc-restoration',
    title: 'Hardwood Restoration & Re-Upholstery',
    category: 'Maintenance & Care',
    summary:
      'Workshop re-sanding, structural re-gluing, hardwax re-oiling, and contract fabric/leather replacement for existing timber assets.',
    deliverables:
      'Workshop pickup, joinery tightening, oil or lacquer refinishing, cushion renewal',
    turnaround: '1–2 Weeks',
    priceNote: 'Quotation upon inquiry',
    imageUrl: SHOWCASE_IMAGES.homeLivingOutdoor,
  },
];
