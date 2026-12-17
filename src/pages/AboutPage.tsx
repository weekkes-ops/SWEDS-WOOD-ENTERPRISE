import {ArrowRight, MapPin, Phone} from 'lucide-react';
import {SHOWCASE_IMAGES, ServiceItem} from '../data/catalog';
import {ServicesSection} from '../components/ServicesSection';

interface AboutPageProps {
  services: ServiceItem[];
  onNavigate: (path: string) => void;
  onInquireService: (service: ServiceItem) => void;
}

const PRINCIPLES = [
  {
    title: '01. We Think and Build Together',
    detail:
      'Every project begins with collaborative measurement, floor-plan alignment, and finish sampling alongside homeowners, architects, and office managers.',
  },
  {
    title: '02. Kiln-Dried Hardwood Joinery',
    detail:
      'We fabricate frames using wedged mortise-and-tenon joinery and selected White Oak, Smoked Walnut, Golden Teak, and Ebonized Ash.',
  },
  {
    title: '03. Tailored Dimensions & Finishes',
    detail:
      'Need a longer boardroom conference table, deeper bed platform, or custom cable wells? Every catalog design can be built to your room size.',
  },
  {
    title: '04. Freetown Workshop & Delivery',
    detail:
      'Crafted at our Sussex, Freetown facility with scheduled site delivery, multi-bay workstation leveling, and after-care restoration.',
  },
];

export function AboutPage({
  services,
  onNavigate,
  onInquireService,
}: AboutPageProps) {
  return (
    <>
      {/* About Hero */}
      <section className="py-12 sm:py-16 border-b border-[#E4E1D8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <nav
            aria-label="Breadcrumb"
            className="text-xs text-[#5C5B55] flex items-center gap-2"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:text-[#171715] hover:underline underline-offset-4"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#171715] font-medium">About Us</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-xs font-medium text-[#6B2D2B]">
                  SWEDS WOOD ENTERPRISE · We think and build together
                </div>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171715] leading-[1.1] text-balance">
                  Craftsmanship Built for Residences &amp; Modern Workspaces
                </h1>
                <p className="text-base text-[#5C5B55] leading-relaxed">
                  Based in Freetown, Sierra Leone, SWEDS WOOD ENTERPRISE designs
                  and manufactures solid wood home and commercial office
                  furniture. From handcrafted beds, dining tables, living room
                  seating, outdoor teak sets, and timber decorations to
                  executive desks, conference tables, modular workstations,
                  cabinets, and reception suites, our workshop pairs traditional
                  joinery with architectural precision.
                </p>
              </div>

              <div className="pt-4 border-t border-[#E4E1D8] space-y-3 text-sm text-[#5C5B55]">
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="w-4 h-4 text-[#6B2D2B] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>2 Sweds Free Avenue Sussex, Freetown Sierra Leone</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone
                    className="w-4 h-4 text-[#6B2D2B] shrink-0"
                    aria-hidden="true"
                  />
                  <a
                    href="tel:+23276442590"
                    className="font-medium text-[#6B2D2B] hover:underline underline-offset-4 tabular-nums"
                  >
                    +232 76 442590
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="/catalog"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/catalog');
                  }}
                  className="min-h-[44px] px-5 py-2.5 text-sm font-medium bg-[#6B2D2B] hover:bg-[#52211F] text-white rounded-md transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Browse Products</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="/contact-us"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact-us');
                  }}
                  className="min-h-[44px] px-5 py-2.5 text-sm font-medium border border-[#6B2D2B] text-[#6B2D2B] hover:bg-[#F1EFE9] rounded-md transition-colors inline-flex items-center whitespace-nowrap"
                >
                  Contact Our Workshop
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="aspect-[4/3] sm:aspect-auto sm:h-full rounded-lg overflow-hidden border border-[#E4E1D8] bg-[#EFECE5]">
                <img
                  src={SHOWCASE_IMAGES.serviceJoinery}
                  alt="SWEDS WOOD ENTERPRISE carpentry and joinery workshop"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] sm:aspect-auto sm:h-full rounded-lg overflow-hidden border border-[#E4E1D8] bg-[#EFECE5]">
                <img
                  src={SHOWCASE_IMAGES.serviceFitout}
                  alt="SWEDS WOOD ENTERPRISE interior architects reviewing timber finishes and floor plans"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Craftsmanship Principles */}
      <section className="py-14 sm:py-16 bg-[#F1EFE9] border-b border-[#E4E1D8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-[#6B2D2B]">
              Our Workshop Standard
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171715]">
              How We Think &amp; Build Together
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRINCIPLES.map((item) => (
              <div
                key={item.title}
                className="bg-white border border-[#E4E1D8] rounded-lg p-6 space-y-2"
              >
                <div className="text-sm font-semibold text-[#171715]">
                  {item.title}
                </div>
                <p className="text-xs sm:text-sm text-[#5C5B55] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Workshop & Fit-Out Services */}
      <ServicesSection
        services={services}
        onInquireService={onInquireService}
      />
    </>
  );
}
