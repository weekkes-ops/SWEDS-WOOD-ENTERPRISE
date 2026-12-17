import {ArrowRight, ShieldCheck} from 'lucide-react';
import {ServiceItem} from '../data/catalog';
import {ServicesSection} from '../components/ServicesSection';

interface ServicesPageProps {
  services: ServiceItem[];
  isAdmin: boolean;
  onNavigate: (path: string) => void;
  onInquireService: (service: ServiceItem) => void;
}

const PROCESS_STEPS = [
  {
    step: '01. Project Brief & Site Survey',
    detail:
      'We review your room measurements, seating counts, and architectural drawings — in person at our Freetown workshop or remotely.',
  },
  {
    step: '02. Timber & Finish Selection',
    detail:
      'Choose from kiln-dried White Oak, Smoked Walnut, Golden Teak, or Ebonized Ash with curated leather, linen, and bouclé upholstery.',
  },
  {
    step: '03. Joinery & Workshop Fabrication',
    detail:
      'Master cabinetmakers construct mortise-and-tenon frames, integrated cable management, and hand-rubbed natural oil finishes.',
  },
  {
    step: '04. White-Glove Delivery & Installation',
    detail:
      'Scheduled transport, precision leveling of conference tables and multi-bay workstations, and complete handover walkthrough.',
  },
];

export function ServicesPage({
  services,
  isAdmin,
  onNavigate,
  onInquireService,
}: ServicesPageProps) {
  return (
    <>
      <section className="py-10 sm:py-12 border-b border-[#E4E1D8]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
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
            <span className="text-[#171715] font-medium">Services</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-[#5C5B55]">
                SWEDS WOOD ENTERPRISE · We think and build together
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171715] leading-tight">
                Workshop &amp; Turnkey Woodwork Services
              </h1>
            </div>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B2D2B] hover:underline underline-offset-4"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isAdmin
                  ? 'Manage Services in Admin Studio'
                  : 'Admin: Add or Update Services'}
              </span>
            </a>
          </div>
        </div>
      </section>

      <ServicesSection
        services={services}
        onInquireService={onInquireService}
      />

      {/* Collaborative Build Process */}
      <section className="py-16 border-t border-[#E4E1D8] bg-[#F1EFE9]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#5C5B55]">
                How We Deliver
              </div>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#171715]">
                From Specification to Installation
              </h2>
            </div>
            <a
              href="/contact-us"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact-us');
              }}
              className="min-h-[42px] px-5 py-2 text-sm font-medium bg-[#6B2D2B] hover:bg-[#52211F] text-white rounded-md inline-flex items-center gap-2 whitespace-nowrap self-start"
            >
              <span>Request a Service Quote</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-[#E4E1D8] rounded-lg p-6 space-y-2"
              >
                <div className="text-sm font-semibold text-[#171715]">
                  {item.step}
                </div>
                <p className="text-xs sm:text-sm text-[#5C5B55] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
