import React, {useState} from 'react';
import {Check} from 'lucide-react';
import {
  Category,
  HOME_CATEGORIES,
  OFFICE_CATEGORIES,
} from '../data/catalog';
import {formatReadableError, submitInquiryToFirestore} from '../lib/firebase';
import {SubmittedInquiry} from './InquiryDrawer';

interface DirectInquirySectionProps {
  onRecordInquiry: (record: SubmittedInquiry) => void;
}

export function DirectInquirySection({
  onRecordInquiry,
}: DirectInquirySectionProps) {
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([
    'Dining',
    'Desks',
  ]);
  const [fullName, setFullName] = useState('');
  const [companyOrHome, setCompanyOrHome] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [details, setDetails] = useState('');
  const [confirmation, setConfirmation] = useState<SubmittedInquiry | null>(
    null
  );
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleCategory = (cat: Category) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      fullName.trim().length < 2 ||
      email.trim().length < 3 ||
      phone.trim().length < 4
    ) {
      setFormError(
        'Please provide your full name, a valid email address, and a phone number (at least 4 characters).'
      );
      return;
    }
    setFormError('');
    setSubmitting(true);

    const hasOffice = selectedCategories.some((c) =>
      (OFFICE_CATEGORIES as readonly string[]).includes(c)
    );
    const hasHome = selectedCategories.some((c) =>
      (HOME_CATEGORIES as readonly string[]).includes(c)
    );

    const projectType =
      hasOffice && hasHome
        ? 'Hospitality / Mixed'
        : hasOffice
        ? 'Corporate Office'
        : 'Residential Home';

    const record: SubmittedInquiry = {
      referenceId: `SWE-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()
        .toString()
        .slice(-4)}`,
      submittedAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      projectType,
      location: companyOrHome.trim() || 'Direct Project Inquiry',
      message: details.trim(),
      itemsSummary:
        selectedCategories.length > 0
          ? selectedCategories.map((c) => `Category Inquiry: ${c}`)
          : ['General Home & Office Furniture Inquiry'],
      estimatedTotal: 0,
    };

    try {
      await submitInquiryToFirestore({
        referenceId: record.referenceId,
        fullName: record.fullName,
        email: record.email,
        phone: record.phone,
        projectType: record.projectType,
        location: record.location,
        message: record.message,
        itemsSummary: record.itemsSummary,
        estimatedTotal: record.estimatedTotal,
      });

      onRecordInquiry(record);
      setConfirmation(record);
      setFullName('');
      setCompanyOrHome('');
      setEmail('');
      setPhone('');
      setDetails('');
    } catch (err) {
      setFormError(
        formatReadableError(
          err,
          'Unable to submit inquiry right now. Please try again.'
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="inquire"
      className="py-16 sm:py-24 border-t border-[#E4E1D8] bg-[#F1EFE9]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Craftsmanship & Scope Explanation */}
        <div className="lg:col-span-5 space-y-6">
          <div className="text-xs font-medium text-[#5C5B55]">
            03. Bespoke Joinery &amp; Direct Consultation
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171715] leading-tight text-balance">
            Tailored timber production for residences and workspaces
          </h2>
          <p className="text-base text-[#5C5B55] leading-relaxed">
            Every SWEDS WOOD ENTERPRISE commission is built from kiln-dried
            hardwoods to your room dimensions, finish schedule, and delivery
            date. Whether furnishing a private residence or outfitting an
            executive office floor, submit your category brief for an itemized
            quotation.
          </p>

          <div className="pt-4 border-t border-[#E4E1D8] grid grid-cols-2 gap-6">
            <div>
              <div className="text-xs text-[#5C5B55]">Home Furniture</div>
              <p className="mt-1 text-sm text-[#171715] font-medium leading-relaxed">
                Bed, Dining, Living Rooms, Outdoor Furniture&apos;s, Decorations
              </p>
            </div>
            <div>
              <div className="text-xs text-[#5C5B55]">Office Furniture</div>
              <p className="mt-1 text-sm text-[#171715] font-medium leading-relaxed">
                Desks, Chairs, Conference Tables, Workstation, Cabinets,
                Reception Chairs, Reception Tables
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E4E1D8] space-y-1.5 text-sm">
            <div className="text-xs text-[#5C5B55]">
              Showroom &amp; Workshop · We think and build together
            </div>
            <div className="font-medium text-[#171715]">
              2 Sweds Free Avenue Sussex, Freetown Sierra Leone
            </div>
            <div className="text-[#5C5B55] tabular-nums">
              Contact:{' '}
              <a
                href="tel:+23276442590"
                className="font-medium text-[#1F352B] hover:underline underline-offset-4"
              >
                +232 76 442590
              </a>
            </div>
          </div>
        </div>

        {/* Right Interactive Category & Inquiry Form */}
        <div className="lg:col-span-7 bg-white border border-[#E4E1D8] rounded-lg p-6 sm:p-8">
          {confirmation ? (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-2 text-base font-semibold text-[#1F352B]">
                <Check className="w-5 h-5 shrink-0" />
                <span>
                  Project Inquiry {confirmation.referenceId} Submitted
                </span>
              </div>
              <p className="text-sm text-[#5C5B55] leading-relaxed">
                Thank you, {confirmation.fullName}. Your brief covering{' '}
                <span className="font-medium text-[#171715]">
                  {confirmation.itemsSummary.join(', ')}
                </span>{' '}
                has been logged for our estimating team. We will contact you at{' '}
                {confirmation.email} with lead times and finish samples.
              </p>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="min-h-[40px] px-4 py-2 text-sm font-medium border border-[#1F352B] text-[#1F352B] hover:bg-[#F1EFE9] rounded-md transition-colors cursor-pointer"
              >
                Submit Another Project Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-[#171715]">
                  Direct Project Inquiry
                </h3>
                <p className="text-xs text-[#5C5B55] mt-1">
                  Select the Home or Office categories you are inquiring about.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 text-xs font-medium text-red-900 bg-red-50 border border-red-200 rounded-md"
                >
                  {formError}
                </div>
              )}

              {/* Interactive Category Selector */}
              <div className="space-y-3">
                <div>
                  <div className="text-xs font-medium text-[#5C5B55] mb-2">
                    Home Furniture Categories
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {HOME_CATEGORIES.map((cat) => {
                      const active = selectedCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1F352B] border-[#1F352B] text-white'
                              : 'bg-[#F8F7F4] border-[#E4E1D8] text-[#171715] hover:border-[#171715]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-[#5C5B55] mb-2">
                    Office Furniture Categories
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {OFFICE_CATEGORIES.map((cat) => {
                      const active = selectedCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-[#1F352B] border-[#1F352B] text-white'
                              : 'bg-[#F8F7F4] border-[#E4E1D8] text-[#171715] hover:border-[#171715]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="direct-name"
                    className="block text-xs font-medium text-[#171715] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="direct-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="direct-company"
                    className="block text-xs font-medium text-[#171715] mb-1.5"
                  >
                    Company / Project Location
                  </label>
                  <input
                    id="direct-company"
                    type="text"
                    value={companyOrHome}
                    onChange={(e) => setCompanyOrHome(e.target.value)}
                    placeholder="Organization or city"
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="direct-email"
                    className="block text-xs font-medium text-[#171715] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="direct-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="direct-phone"
                    className="block text-xs font-medium text-[#171715] mb-1.5"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="direct-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+232 76 442590"
                    className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="direct-details"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Quantities, Dimensions &amp; Timber Preferences
                </label>
                <textarea
                  id="direct-details"
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Share estimated quantities (e.g. 12 workstations, 1 reception table, 2 beds) or desired wood finishes..."
                  className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <span className="text-xs text-[#5C5B55] tabular-nums">
                  {selectedCategories.length} categories selected
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-6 py-2.5 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] focus-visible:ring-offset-2"
                >
                  {submitting ? 'Submitting...' : 'Request Project Quote'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
