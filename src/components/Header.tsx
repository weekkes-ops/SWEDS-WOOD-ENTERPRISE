import {useState} from 'react';
import {Menu, X} from 'lucide-react';
import {RouteMatch, SYSTEM_LOGO_URL} from '../lib/router';

interface HeaderProps {
  route: RouteMatch;
  inquiryCount: number;
  onNavigate: (path: string) => void;
  onOpenInquiryDrawer: () => void;
}

const NAV_LINKS: Array<{
  label: string;
  path: string;
  match: (route: RouteMatch) => boolean;
}> = [
  {
    label: 'Home',
    path: '/',
    match: (r) => r.page === 'home',
  },
  {
    label: 'Home Furniture',
    path: '/home-furniture',
    match: (r) => r.page === 'home-furniture',
  },
  {
    label: 'Office Furniture',
    path: '/office-furniture',
    match: (r) => r.page === 'office-furniture',
  },
  {
    label: 'Services',
    path: '/services',
    match: (r) => r.page === 'services',
  },
  {
    label: 'Inquire',
    path: '/inquire',
    match: (r) => r.page === 'inquire',
  },
];

export function Header({
  route,
  inquiryCount,
  onNavigate,
  onOpenInquiryDrawer,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E4E1D8]">
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Official System Logo + Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="inline-flex items-center gap-2.5 font-display text-lg sm:text-xl font-semibold tracking-tight text-[#171715] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] focus-visible:ring-offset-2 rounded-sm"
        >
          <img
            src={SYSTEM_LOGO_URL}
            alt="SWEDS WOOD ENTERPRISE Logo"
            className="w-9 h-9 rounded-sm object-contain bg-white border border-[#E4E1D8] p-0.5 shrink-0"
          />
          <span>SWEDS WOOD ENTERPRISE</span>
        </a>

        {/* Zone 2: 5 Single-line Page Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5C5B55]"
        >
          {NAV_LINKS.map((item) => {
            const active = item.match(route);
            return (
              <a
                key={item.path}
                href={item.path}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`hover:text-[#171715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] rounded-sm ${
                  active ? 'text-[#171715] underline underline-offset-4' : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (+ Mobile Menu Toggle on small screens) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenInquiryDrawer}
            className="min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1F352B] hover:bg-[#172820] transition-colors duration-150 rounded-md whitespace-nowrap shrink-0 tabular-nums cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] focus-visible:ring-offset-2"
          >
            {inquiryCount > 0
              ? `Inquiry List (${inquiryCount})`
              : 'Request Quote'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-md border border-[#E4E1D8] bg-white text-[#171715] hover:bg-[#F1EFE9] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Page Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden bg-[#F8F7F4] border-b border-[#E4E1D8] px-4 py-3 space-y-1 shadow-md"
        >
          {[
            ...NAV_LINKS,
            {label: 'Full Catalog', path: '/catalog', match: (r: RouteMatch) => r.page === 'catalog'},
            {label: 'Admin Studio', path: '/admin', match: (r: RouteMatch) => r.page === 'admin'},
          ].map((item) => {
            const active = item.match(route);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`block px-3 py-2.5 rounded-md text-sm font-medium ${
                  active
                    ? 'bg-[#1F352B] text-white'
                    : 'text-[#171715] hover:bg-[#EFECE5]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
