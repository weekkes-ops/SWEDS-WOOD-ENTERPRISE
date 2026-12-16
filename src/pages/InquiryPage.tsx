import {ArrowRight} from 'lucide-react';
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
            <span className="text-[#171715] font-medium">Direct Inquiry</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-[#5C5B55]">
                SWEDS WOOD ENTERPRISE · We think and build together
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171715] leading-tight">
                Project Inquiry &amp; Showroom Desk
              </h1>
            </div>

            {inquiryItems.length > 0 && (
              <button
                type="button"
                onClick={onOpenInquiryDrawer}
                className="min-h-[42px] px-4 py-2 text-xs font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md inline-flex items-center gap-2 whitespace-nowrap cursor-pointer self-start"
              >
                <span>
                  Review Saved Inquiry List ({inquiryItems.length}{' '}
                  {inquiryItems.length === 1 ? 'item' : 'items'})
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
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
                    <span className="text-[#1F352B] font-medium">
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
