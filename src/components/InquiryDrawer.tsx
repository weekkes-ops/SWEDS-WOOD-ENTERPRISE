import React, {useState} from 'react';
import {Check, Minus, Plus, Trash2, X} from 'lucide-react';
import {FurnitureItem, TimberFinish} from '../data/catalog';
import {formatReadableError, submitInquiryToFirestore} from '../lib/firebase';

export interface InquiryLineItem {
  key: string;
  item: FurnitureItem;
  finish: TimberFinish;
  quantity: number;
  customNote: string;
}

export interface SubmittedInquiry {
  referenceId: string;
  submittedAt: string;
  fullName: string;
  email: string;
  phone: string;
  projectType: 'Residential Home' | 'Corporate Office' | 'Hospitality / Mixed';
  location: string;
  message: string;
  itemsSummary: string[];
  estimatedTotal: number;
}

interface InquiryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: InquiryLineItem[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearItems: () => void;
  submittedHistory: SubmittedInquiry[];
  onRecordInquiry: (record: SubmittedInquiry) => void;
  selectedServiceNote?: string | null;
  onClearServiceNote?: () => void;
}

export function InquiryDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearItems,
  submittedHistory,
  onRecordInquiry,
  selectedServiceNote,
  onClearServiceNote,
}: InquiryDrawerProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState<
    'Residential Home' | 'Corporate Office' | 'Hospitality / Mixed'
  >('Residential Home');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [latestReceipt, setLatestReceipt] = useState<SubmittedInquiry | null>(
    null
  );

  if (!isOpen) return null;

  const estimatedTotal = items.reduce(
    (sum, line) => sum + line.item.guidePrice * line.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      fullName.trim().length < 2 ||
      email.trim().length < 3 ||
      phone.trim().length < 4
    ) {
      setError(
        'Please enter your full name, a valid email address, and a phone number (at least 4 characters).'
      );
      return;
    }
    setError('');
    setSubmitting(true);

    const referenceId = `SWE-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()
      .toString()
      .slice(-4)}`;

    const itemsSummary =
      items.length > 0
        ? items.map(
            (line) =>
              `${line.quantity}× ${line.item.name} (${line.finish}${
                line.customNote ? ` — ${line.customNote}` : ''
              })`
          )
        : selectedServiceNote
        ? [`Service Inquiry: ${selectedServiceNote}`]
        : ['General Catalog & Custom Timber Consultation'];

    if (items.length > 0 && selectedServiceNote) {
      itemsSummary.push(`Service Inquiry: ${selectedServiceNote}`);
    }

    const record: SubmittedInquiry = {
      referenceId,
      submittedAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      projectType,
      location: location.trim() || 'To be confirmed',
      message: message.trim(),
      itemsSummary,
      estimatedTotal,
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
      setLatestReceipt(record);
      onClearItems();
      onClearServiceNote?.();
      setFullName('');
      setEmail('');
      setPhone('');
      setLocation('');
      setMessage('');
    } catch (err) {
      setError(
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
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-inquiry-title"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-lg h-full bg-[#F8F7F4] border-l border-[#E4E1D8] flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="sticky top-0 z-10 bg-[#F8F7F4] border-b border-[#E4E1D8] px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h2
              id="drawer-inquiry-title"
              className="font-display text-2xl font-semibold text-[#171715]"
            >
              Project Inquiry &amp; Quote List
            </h2>
            <p className="text-xs text-[#5C5B55] tabular-nums">
              {items.length} selected {items.length === 1 ? 'piece' : 'pieces'} ·
              Custom finishes &amp; bulk pricing available
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inquiry drawer"
            className="w-10 h-10 flex items-center justify-center rounded-md border border-[#E4E1D8] bg-white text-[#171715] hover:bg-[#F1EFE9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1">
          {latestReceipt && (
            <div className="p-5 bg-white border border-[#1F352B] rounded-lg space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#1F352B]">
                <Check className="w-4 h-4 shrink-0" />
                <span>Inquiry {latestReceipt.referenceId} Received</span>
              </div>
              <p className="text-sm text-[#5C5B55]">
                Thank you, {latestReceipt.fullName}. Our SWEDS WOOD ENTERPRISE
                project desk has logged your specification for{' '}
                <span className="text-[#171715] font-medium">
                  {latestReceipt.projectType}
                </span>{' '}
                and will respond to {latestReceipt.email} within 1 business day.
              </p>
              <ul className="text-xs text-[#5C5B55] space-y-1 pt-2 border-t border-[#E4E1D8]">
                {latestReceipt.itemsSummary.map((line, i) => (
                  <li key={i}>· {line}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setLatestReceipt(null)}
                className="text-xs font-medium text-[#1F352B] underline underline-offset-4 cursor-pointer"
              >
                Start another inquiry
              </button>
            </div>
          )}

          {/* Selected Furniture Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#171715]">
                Selected Furniture Specifications
              </h3>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={onClearItems}
                  className="text-xs text-[#5C5B55] hover:text-[#171715] underline underline-offset-4 cursor-pointer"
                >
                  Clear list
                </button>
              )}
            </div>

            {selectedServiceNote && (
              <div className="p-3 bg-white border border-[#1F352B] rounded-md flex items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-semibold text-[#171715]">
                    Service Request:
                  </span>{' '}
                  <span className="text-[#5C5B55]">{selectedServiceNote}</span>
                </div>
                {onClearServiceNote && (
                  <button
                    type="button"
                    onClick={onClearServiceNote}
                    className="text-[#5C5B55] hover:text-[#171715] underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            )}

            {items.length === 0 ? (
              <div className="p-5 bg-white border border-[#E4E1D8] rounded-lg text-sm text-[#5C5B55]">
                Your inquiry list is currently empty. Add pieces from the Home or
                Office catalog, or submit a direct consultation request below.
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((line) => (
                  <div
                    key={line.key}
                    className="p-4 bg-white border border-[#E4E1D8] rounded-lg flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs text-[#5C5B55]">
                          {line.item.category} · {line.finish}
                        </div>
                        <div className="text-sm font-semibold text-[#171715]">
                          {line.item.name}
                        </div>
                        {line.customNote && (
                          <div className="mt-1 text-xs text-[#5C5B55]">
                            Note: {line.customNote}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(line.key)}
                        aria-label={`Remove ${line.item.name}`}
                        className="w-8 h-8 flex items-center justify-center text-[#5C5B55] hover:text-[#171715] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E4E1D8]">
                      <div className="flex items-center border border-[#E4E1D8] rounded-md">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, -1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F1EFE9] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-medium tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(line.key, 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-[#F1EFE9] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-sm font-medium text-[#171715] tabular-nums">
                        $
                        {(
                          line.item.guidePrice * line.quantity
                        ).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}

                <div className="p-4 bg-[#F1EFE9] border border-[#E4E1D8] rounded-lg flex items-center justify-between">
                  <span className="text-xs font-medium text-[#5C5B55]">
                    Indicative Guide Estimate
                  </span>
                  <span className="text-base font-semibold text-[#171715] tabular-nums">
                    ${estimatedTotal.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quote Inquiry Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2 border-t border-[#E4E1D8]">
            <h3 className="text-sm font-semibold text-[#171715]">
              Submit Inquiry for Formal Quotation
            </h3>

            {error && (
              <div
                role="alert"
                className="p-3 text-xs font-medium text-red-900 bg-red-50 border border-red-200 rounded-md"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="drawer-name"
                  className="block text-xs font-medium text-[#171715] mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="drawer-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ama Mensah"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                />
              </div>
              <div>
                <label
                  htmlFor="drawer-phone"
                  className="block text-xs font-medium text-[#171715] mb-1"
                >
                  Phone / WhatsApp *
                </label>
                <input
                  id="drawer-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+232 76 442590"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="drawer-email"
                  className="block text-xs font-medium text-[#171715] mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="drawer-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="procurement@company.com"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                />
              </div>
              <div>
                <label
                  htmlFor="drawer-project-type"
                  className="block text-xs font-medium text-[#171715] mb-1"
                >
                  Project Type
                </label>
                <select
                  id="drawer-project-type"
                  value={projectType}
                  onChange={(e) =>
                    setProjectType(
                      e.target.value as
                        | 'Residential Home'
                        | 'Corporate Office'
                        | 'Hospitality / Mixed'
                    )
                  }
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
                >
                  <option value="Residential Home">Residential Home</option>
                  <option value="Corporate Office">Corporate Office</option>
                  <option value="Hospitality / Mixed">Hospitality / Mixed</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="drawer-location"
                className="block text-xs font-medium text-[#171715] mb-1"
              >
                Delivery City / Site Address
              </label>
              <input
                id="drawer-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City & installation timeline"
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
              />
            </div>

            <div>
              <label
                htmlFor="drawer-notes"
                className="block text-xs font-medium text-[#171715] mb-1"
              >
                Additional Requirements
              </label>
              <textarea
                id="drawer-notes"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Specify custom timber dimensions, bulk office seat counts, or showroom visit request..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#E4E1D8] rounded-md text-[#171715] focus:outline-none focus:border-[#1F352B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[44px] px-5 py-2.5 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] focus-visible:ring-offset-2"
            >
              {submitting ? 'Submitting Inquiry...' : 'Send Quotation Inquiry'}
            </button>
          </form>

          {/* Saved Inquiry Log */}
          {submittedHistory.length > 0 && (
            <div className="pt-4 border-t border-[#E4E1D8] space-y-2">
              <h4 className="text-xs font-medium text-[#5C5B55]">
                Recent Submitted Inquiries
              </h4>
              <div className="space-y-2">
                {submittedHistory.slice(0, 3).map((rec) => (
                  <div
                    key={rec.referenceId}
                    className="p-3 bg-white border border-[#E4E1D8] rounded-md text-xs flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-mono font-medium text-[#171715]">
                        {rec.referenceId}
                      </span>{' '}
                      <span className="text-[#5C5B55]">
                        · {rec.projectType} · {rec.submittedAt}
                      </span>
                    </div>
                    <span className="font-medium text-[#1F352B] whitespace-nowrap">
                      Logged
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
