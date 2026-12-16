import {Division} from '../data/catalog';

interface HeaderProps {
  inquiryCount: number;
  onOpenInquiryDrawer: () => void;
  onNavigateDivision: (division: Division) => void;
}

export function Header({
  inquiryCount,
  onOpenInquiryDrawer,
  onNavigateDivision,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-16 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E4E1D8]">
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#171715] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] focus-visible:ring-offset-2 rounded-sm"
        >
          SWEDS WOOD ENTERPRISE
        </a>

        {/* Zone 2: 4 Single-line Text Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5B55]"
        >
          <a
            href="#catalog"
            onClick={() => onNavigateDivision('Home Furniture')}
            className="hover:text-[#171715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] rounded-sm"
          >
            Home Furniture
          </a>
          <a
            href="#catalog"
            onClick={() => onNavigateDivision('Office Furniture')}
            className="hover:text-[#171715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] rounded-sm"
          >
            Office Furniture
          </a>
          <a
            href="#services"
            className="hover:text-[#171715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] rounded-sm"
          >
            Services
          </a>
          <a
            href="#inquire"
            className="hover:text-[#171715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] rounded-sm"
          >
            Direct Inquiry
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenInquiryDrawer}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1F352B] hover:bg-[#172820] transition-colors duration-150 rounded-md whitespace-nowrap shrink-0 tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] focus-visible:ring-offset-2"
          >
            {inquiryCount > 0
              ? `Inquiry List (${inquiryCount})`
              : 'Request Quote'}
          </button>
        </div>
      </div>
    </header>
  );
}
