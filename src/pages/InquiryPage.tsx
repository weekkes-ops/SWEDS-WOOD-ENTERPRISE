import {ArrowRight, Clock, MapPin, Phone} from 'lucide-react';
import {DirectInquirySection} from '../components/DirectInquirySection';
import {InquiryLineItem, SubmittedInquiry} from '../components/InquiryDrawer';

interface InquiryPageProps {
  inquiryItems: InquiryLineItem[];
  submittedHistory: SubmittedInquiry[];
  onNavigate: (path: string) => void;
  onOpenInquiryDrawer: () => void;
  onRecordInquiry: (record: SubmittedInquiry) => void;
}

export function InquiryPage({
  inquiryItems,
  submittedHistory,
  onNavigate,
  onOpenInquiryDrawer,
  onRecordInquiry,
}: InquiryPageProps) {
  return (
    <>
      <section className="py-10 sm:py-12 border-b border-[#E4E1D8] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-6">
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
            <span className="text-[#171715] font-medium">Contact Us</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-[#6B2D2B]">
                SWEDS WOOD ENTERPRISE · We think and build together
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171715] leading-tight">
                Contact Us &amp; Direct Project Inquiry
              </h1>
            </div>

            {inquiryItems.length > 0 && (
              <button
                type="button"
                onClick={onOpenInquiryDrawer}
                className="min-h-[42px] px-4 py-2 text-xs font-medium bg-[#6B2D2B] hover:bg-[#52211F] text-white rounded-md inline-flex items-center gap-2 whitespace-nowrap cursor-pointer self-start"
              >
                <span>
                  Review Saved Inquiry List ({inquiryItems.length}{' '}
                  {inquiryItems.length === 1 ? 'item' : 'items'})
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Direct Contact Details Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-[#F8F7F4] border border-[#E4E1D8] rounded-lg flex items-start gap-3">
              <MapPin
                className="w-4 h-4 text-[#6B2D2B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-xs space-y-0.5">
                <div className="font-semibold text-[#171715]">
                  Showroom &amp; Workshop Address
                </div>
                <div className="text-[#5C5B55]">
                  2 Sweds Free Avenue Sussex, Freetown Sierra Leone
                </div>
              </div>
            </div>
            <div className="p-4 bg-[#F8F7F4] border border-[#E4E1D8] rounded-lg flex items-start gap-3">
              <Phone
                className="w-4 h-4 text-[#6B2D2B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-xs space-y-0.5">
                <div className="font-semibold text-[#171715]">
                  Phone &amp; WhatsApp Desk
                </div>
                <a
                  href="tel:+23276442590"
                  className="text-[#6B2D2B] font-medium hover:underline underline-offset-4 tabular-nums"
                >
                  +232 76 442590
                </a>
              </div>
            </div>
            <div className="p-4 bg-[#F8F7F4] border border-[#E4E1D8] rounded-lg flex items-start gap-3">
              <Clock
                className="w-4 h-4 text-[#6B2D2B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-xs space-y-0.5">
                <div className="font-semibold text-[#171715]">
                  Showroom Viewing Hours
                </div>
                <div className="text-[#5C5B55]">
                  Monday – Saturday · 8:30 AM – 5:30 PM
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <DirectInquirySection onRecordInquiry={onRecordInquiry} />

      {submittedHistory.length > 0 && (
        <section className="py-12 border-t border-[#E4E1D8] bg-white">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-[#171715]">
              Your Recent Submitted Inquiries
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {submittedHistory.slice(0, 4).map((rec) => (
                <div
                  key={rec.referenceId}
                  className="p-4 bg-[#F8F7F4] border border-[#E4E1D8] rounded-lg space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#171715]">
                      {rec.referenceId}
                    </span>
                    <span className="text-[#6B2D2B] font-medium">
                      {rec.submittedAt}
                    </span>
                  </div>
                  <div className="text-[#171715] font-medium">
                    {rec.projectType} · {rec.location}
                  </div>
                  <div className="text-[#5C5B55]">
                    {rec.itemsSummary.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
