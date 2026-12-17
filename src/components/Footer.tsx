import {ShieldCheck} from 'lucide-react';
import {HOME_CATEGORIES, OFFICE_CATEGORIES} from '../data/catalog';
import {SYSTEM_LOGO_URL, buildCategoryUrl} from '../lib/router';

interface FooterProps {
  onNavigate: (path: string) => void;
  onOpenInquiryDrawer: () => void;
}

export function Footer({onNavigate, onOpenInquiryDrawer}: FooterProps) {
  return (
    <footer className="bg-[#231413] text-[#F8F7F4] py-12 border-t border-[#422321]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-3.5">
            <img
              src={SYSTEM_LOGO_URL}
              alt="SWEDS WOOD ENTERPRISE Logo"
              className="w-14 h-14 rounded-md bg-white p-1 object-contain shrink-0"
            />
            <div>
              <div className="font-display text-2xl font-semibold tracking-tight leading-none">
                SWEDS WOOD ENTERPRISE
              </div>
              <p className="mt-1 text-xs font-medium text-[#E5C8BF]">
                We think and build together
              </p>
            </div>
          </div>

          <p className="text-sm text-[#D6C7C3] leading-relaxed max-w-sm">
            Architectural residential and commercial timber furniture crafted to
            specification. Direct inquiries, custom dimensions, and turnkey
            office fit-outs.
          </p>
          <div className="pt-1 space-y-1 text-xs text-[#E5C8BF]">
            <div>2 Sweds Free Avenue Sussex, Freetown Sierra Leone</div>
            <div>
              Contact:{' '}
              <a
                href="tel:+23276442590"
                className="text-white hover:underline underline-offset-4 tabular-nums"
              >
                +232 76 442590
              </a>
            </div>
          </div>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-xs">
          <a
            href="/home-furniture"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/home-furniture');
            }}
            className="inline-block font-semibold text-white hover:underline underline-offset-4"
          >
            Home Furniture
          </a>
          <ul className="space-y-1.5 text-[#D6C7C3]">
            {HOME_CATEGORIES.map((cat) => {
              const url = buildCategoryUrl('Home Furniture', cat);
              return (
                <li key={cat}>
                  <a
                    href={url}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(url);
                    }}
                    className="hover:text-white hover:underline underline-offset-4"
                  >
                    {cat}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5 text-xs">
          <a
            href="/office-furniture"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/office-furniture');
            }}
            className="inline-block font-semibold text-white hover:underline underline-offset-4"
          >
            Office Furniture
          </a>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[#D6C7C3]">
            {OFFICE_CATEGORIES.map((cat) => {
              const url = buildCategoryUrl('Office Furniture', cat);
              return (
                <li key={cat}>
                  <a
                    href={url}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(url);
                    }}
                    className="hover:text-white hover:underline underline-offset-4 text-left"
                  >
                    {cat}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 mt-10 pt-6 border-t border-[#422321] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C7B3AE]">
        <span>
          © {new Date().getFullYear()} SWEDS WOOD ENTERPRISE. All rights
          reserved.
        </span>
        <div className="flex flex-wrap items-center gap-6">
          <a
            href="/about-us"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/about-us');
            }}
            className="text-[#F8F7F4] hover:underline underline-offset-4"
          >
            About Us
          </a>
          <a
            href="/catalog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/catalog');
            }}
            className="text-[#F8F7F4] hover:underline underline-offset-4"
          >
            Products
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="text-[#F8F7F4] hover:underline underline-offset-4"
          >
            Blog
          </a>
          <a
            href="/contact-us"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/contact-us');
            }}
            className="text-[#F8F7F4] hover:underline underline-offset-4"
          >
            Contact Us
          </a>
          <button
            type="button"
            onClick={onOpenInquiryDrawer}
            className="text-[#F8F7F4] hover:underline underline-offset-4 cursor-pointer"
          >
            Inquiry List
          </button>
          <a
            href="/admin"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/admin');
            }}
            className="inline-flex items-center gap-1.5 text-[#E5C8BF] hover:text-white hover:underline underline-offset-4"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Admin Studio</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
