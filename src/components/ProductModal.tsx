import {useState} from 'react';
import {Minus, Plus, X} from 'lucide-react';
import {
  FurnitureItem,
  TIMBER_FINISH_SWATCHES,
  TimberFinish,
} from '../data/catalog';
import {CatalogVisual} from './FurnitureElevation';

interface ProductModalProps {
  item: FurnitureItem;
  onClose: () => void;
  onAddToInquiry: (
    item: FurnitureItem,
    finish: TimberFinish,
    quantity: number,
    customNote: string,
    openDrawerAfter?: boolean
  ) => void;
}

export function ProductModal({
  item,
  onClose,
  onAddToInquiry,
}: ProductModalProps) {
  const [selectedFinish, setSelectedFinish] = useState<TimberFinish>(
    item.finishes[0] ?? 'Natural White Oak'
  );
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [viewMode, setViewMode] = useState<'photo' | 'elevation'>(
    item.image ? 'photo' : 'elevation'
  );

  const handleSubmit = (openDrawerAfter: boolean) => {
    onAddToInquiry(item, selectedFinish, quantity, customNote.trim(), openDrawerAfter);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white border border-[#E4E1D8] rounded-lg shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product specification"
          className="absolute top-4 right-4 z-10 w-10 h-10 flex items-center justify-center rounded-md bg-white/90 border border-[#E4E1D8] text-[#171715] hover:bg-[#F1EFE9] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B]"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Visual Column */}
        <div className="md:col-span-6 bg-[#F3F1EC] flex flex-col justify-between p-6 border-b md:border-b-0 md:border-r border-[#E4E1D8]">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-md border border-[#E4E1D8] bg-[#F3F1EC]">
            <CatalogVisual
              image={item.image}
              alt={`${item.name} — ${item.category}`}
              elevationType={item.elevationType}
              finish={selectedFinish}
              dimensions={item.dimensions}
              forceElevation={viewMode === 'elevation'}
            />
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="text-xs font-mono text-[#5C5B55] tabular-nums">
              {item.sku} · {item.dimensions}
            </div>
            {item.image && (
              <div className="flex items-center gap-1 p-1 bg-[#E7E4DC] rounded-md">
                <button
                  type="button"
                  onClick={() => setViewMode('photo')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'photo'
                      ? 'bg-white text-[#171715]'
                      : 'text-[#5C5B55] hover:text-[#171715]'
                  }`}
                >
                  Studio View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('elevation')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    viewMode === 'elevation'
                      ? 'bg-white text-[#171715]'
                      : 'text-[#5C5B55] hover:text-[#171715]'
                  }`}
                >
                  Elevation
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Contiguous Specification & Inquiry Module */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs text-[#5C5B55]">
              <span>{item.division}</span>
              <span aria-hidden="true">·</span>
              <span>{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>{item.leadTime}</span>
            </div>

            <div>
              <h2
                id="modal-product-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#171715] leading-tight"
              >
                {item.name}
              </h2>
              <p className="mt-1.5 text-base font-medium text-[#171715] tabular-nums">
                From ${item.guidePrice.toLocaleString()}{' '}
                <span className="text-xs font-normal text-[#5C5B55]">
                  indicative unit guide
                </span>
              </p>
            </div>

            <p className="text-sm text-[#5C5B55] leading-relaxed">
              {item.description}
            </p>

            <div className="pt-2 border-t border-[#E4E1D8] text-xs text-[#5C5B55] space-y-1">
              <div>
                <span className="font-medium text-[#171715]">Materials:</span>{' '}
                {item.materials}
              </div>
              <div className="tabular-nums">
                <span className="font-medium text-[#171715]">
                  Standard Dimensions:
                </span>{' '}
                {item.dimensions}
              </div>
            </div>

            {/* Timber Finish Swatches */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-medium text-[#171715]">
                  Timber Finish: {selectedFinish}
                </span>
                <span className="text-[#5C5B55]">
                  {(
                    TIMBER_FINISH_SWATCHES[selectedFinish] ??
                    TIMBER_FINISH_SWATCHES['Natural White Oak']
                  ).note}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(item.finishes.length > 0
                  ? item.finishes
                  : (['Natural White Oak'] as TimberFinish[])
                ).map((finish) => {
                  const swatch =
                    TIMBER_FINISH_SWATCHES[finish] ??
                    TIMBER_FINISH_SWATCHES['Natural White Oak'];
                  const active = selectedFinish === finish;
                  return (
                    <button
                      key={finish}
                      type="button"
                      onClick={() => setSelectedFinish(finish)}
                      className={`min-h-[40px] px-3 py-1.5 rounded-md border text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B] ${
                        active
                          ? 'border-[#171715] bg-[#F1EFE9] text-[#171715]'
                          : 'border-[#E4E1D8] bg-white text-[#5C5B55] hover:border-[#171715]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0"
                        style={{backgroundColor: swatch.hex}}
                        aria-hidden="true"
                      />
                      <span>{finish}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Custom Specification Note */}
            <div>
              <label
                htmlFor="custom-spec-note"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Custom sizing, upholstery, or cable-cutout notes (optional)
              </label>
              <input
                id="custom-spec-note"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g. Extend length to 280 cm, add 2 brass power ports"
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] placeholder:text-[#8C8A82] focus:outline-none focus:border-[#1F352B]"
              />
            </div>
          </div>

          {/* Quantity & Action Row */}
          <div className="pt-4 border-t border-[#E4E1D8] flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-[#E4E1D8] rounded-md bg-white">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center text-[#171715] hover:bg-[#F1EFE9] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="w-10 h-10 flex items-center justify-center text-[#171715] hover:bg-[#F1EFE9] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="flex-1 min-h-[40px] px-4 py-2 text-sm font-medium border border-[#1F352B] text-[#1F352B] hover:bg-[#F1EFE9] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B]"
            >
              Add to Inquiry List
            </button>

            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="flex-1 min-h-[40px] px-4 py-2 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F352B]"
            >
              Inquire Directly
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
