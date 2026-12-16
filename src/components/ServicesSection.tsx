import {useEffect, useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {ServiceItem} from '../data/catalog';

interface ServicesSectionProps {
  services: ServiceItem[];
  onInquireService: (service: ServiceItem) => void;
}

export function ServicesSection({
  services,
  onInquireService,
}: ServicesSectionProps) {
  return (
    <section
      id="services"
      className="py-16 sm:py-20 border-t border-[#E4E1D8] bg-white"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-medium text-[#5C5B55]">
              02. Workshop &amp; Turnkey Services
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171715] leading-tight text-balance">
              Custom Joinery, Office Fit-Outs &amp; Installation
            </h2>
          </div>
          <p className="text-sm text-[#5C5B55] max-w-md leading-relaxed">
            Beyond standard pieces, SWEDS WOOD ENTERPRISE delivers end-to-end
            carpentry, finish curation, and on-site commercial installation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onInquire={() => onInquireService(service)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  onInquire,
}: {
  service: ServiceItem;
  onInquire: () => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [service.imageUrl]);

  return (
    <article className="bg-[#F8F7F4] border border-[#E4E1D8] rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <div className="aspect-[16/10] w-full bg-[#EFECE5] border-b border-[#E4E1D8] overflow-hidden">
        {service.imageUrl && !imgFailed ? (
          <img
            src={service.imageUrl}
            alt={service.title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-6 text-center">
            <span className="font-display text-2xl font-semibold text-[#171715]">
              {service.title}
            </span>
          </div>
        )}
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[#5C5B55]">
            <span>{service.category}</span>
            <span className="tabular-nums">{service.turnaround}</span>
          </div>

          <h3 className="font-display text-2xl font-semibold text-[#171715] leading-snug">
            {service.title}
          </h3>

          <p className="text-sm text-[#5C5B55] leading-relaxed">
            {service.summary}
          </p>

          <div className="pt-2 border-t border-[#E4E1D8] text-xs text-[#5C5B55] space-y-1">
            <div>
              <span className="font-medium text-[#171715]">Deliverables:</span>{' '}
              {service.deliverables}
            </div>
            <div>
              <span className="font-medium text-[#171715]">Lead Time:</span>{' '}
              {service.turnaround}
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onInquire}
            className="min-h-[40px] px-4 py-2 text-xs font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B]"
          >
            <span>Inquire About Service</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
