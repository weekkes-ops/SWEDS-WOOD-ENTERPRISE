import {useEffect, useState} from 'react';
import {ArrowLeft, Minus, Plus} from 'lucide-react';
import {
  FurnitureItem,
  TIMBER_FINISH_SWATCHES,
  TimberFinish,
} from '../data/catalog';
import {CatalogVisual} from '../components/FurnitureElevation';
import {buildCategoryUrl, buildProductUrl} from '../lib/router';

interface ProductDetailPageProps {
  productId: string;
  products: FurnitureItem[];
  onNavigate: (path: string) => void;
  onAddToInquiry: (
    item: FurnitureItem,
    finish: TimberFinish,
    quantity: number,
    customNote: string,
    openDrawerAfter?: boolean
  ) => void;
}

export function ProductDetailPage({
  productId,
  products,
  onNavigate,
  onAddToInquiry,
}: ProductDetailPageProps) {
  const item = products.find((p) => p.id === productId);

  const [selectedFinish, setSelectedFinish] = useState<TimberFinish>(
    item?.finishes[0] ?? 'Natural White Oak'
  );
  const [quantity, setQuantity] = useState(1);
  const [customNote, setCustomNote] = useState('');
  const [viewMode, setViewMode] = useState<'photo' | 'elevation'>(
    item?.image ? 'photo' : 'elevation'
  );

  useEffect(() => {
    if (item) {
      setSelectedFinish(item.finishes[0] ?? 'Natural White Oak');
      setQuantity(1);
      setCustomNote('');
      setViewMode(item.image ? 'photo' : 'elevation');
    }
  }, [item]);

  if (!item) {
    return (
      <section className="py-20">
        <div className="max-w-[760px] mx-auto px-4 sm:px-6 text-center space-y-5 bg-white border border-[#E4E1D8] rounded-lg p-10">
          <h1 className="font-display text-3xl font-semibold text-[#171715]">
            Furniture Piece Not Found
          </h1>
          <p className="text-sm text-[#5C5B55]">
            This catalog item may have been removed or updated. Return to our
            catalog to explore all 12 Home &amp; Office categories.
          </p>
          <div className="pt-2">
            <a
              href="/catalog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/catalog');
              }}
              className="min-h-[42px] px-5 py-2 text-sm font-medium bg-[#1F352B] text-white rounded-md inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Full Catalog</span>
            </a>
          </div>
        </div>
      </section>
    );
  }

  const divisionPath = buildCategoryUrl(item.division);
  const categoryPath = buildCategoryUrl(item.division, item.category);
  const related = products
    .filter((p) => p.id !== item.id && p.division === item.division)
    .slice(0, 3);

  const activeSwatch =
    TIMBER_FINISH_SWATCHES[selectedFinish] ??
    TIMBER_FINISH_SWATCHES['Natural White Oak'];

  return (
    <section className="py-10 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="text-xs text-[#5C5B55] flex flex-wrap items-center gap-2"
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
          <a
            href={divisionPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(divisionPath);
            }}
            className="hover:text-[#171715] hover:underline underline-offset-4"
          >
            {item.division}
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={categoryPath}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(categoryPath);
            }}
            className="hover:text-[#171715] hover:underline underline-offset-4"
          >
            {item.category}
          </a>
          <span aria-hidden="true">/</span>
          <span className="text-[#171715] font-medium">{item.name}</span>
        </nav>

        {/* Contiguous PDP Split */}
        <div className="bg-white border border-[#E4E1D8] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Visual Column */}
          <div className="lg:col-span-6 bg-[#F3F1EC] flex flex-col justify-between p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#E4E1D8]">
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

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-mono text-[#5C5B55] tabular-nums">
                {item.sku} · {item.dimensions}
              </div>
              {item.image && (
                <div className="flex items-center gap-1 p-1 bg-[#E7E4DC] rounded-md">
                  <button
                    type="button"
                    onClick={() => setViewMode('photo')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      viewMode === 'elevation'
                        ? 'bg-white text-[#171715]'
                        : 'text-[#5C5B55] hover:text-[#171715]'
                    }`}
                  >
                    Elevation Drawing
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Contiguous Specification & Inquiry Module */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C5B55]">
                <span>{item.division}</span>
                <span aria-hidden="true">·</span>
                <span>{item.category}</span>
                <span aria-hidden="true">·</span>
                <span>{item.leadTime}</span>
                {item.availabilityTag && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#1F352B] font-medium">
                      {item.availabilityTag}
                    </span>
                  </>
                )}
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171715] leading-tight">
                  {item.name}
                </h1>
                <p className="mt-2 text-lg font-medium text-[#171715] tabular-nums">
                  From ${item.guidePrice.toLocaleString()}{' '}
                  <span className="text-xs font-normal text-[#5C5B55]">
                    indicative unit guide
                  </span>
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#5C5B55] leading-relaxed">
                {item.description}
              </p>

              <div className="pt-3 border-t border-[#E4E1D8] text-xs text-[#5C5B55] space-y-1.5">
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
                  <span className="text-[#5C5B55]">{activeSwatch.note}</span>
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
                        className={`min-h-[40px] px-3 py-1.5 rounded-md border text-xs font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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

              <div>
                <label
                  htmlFor="pdp-custom-note"
                  className="block text-xs font-medium text-[#171715] mb-1.5"
                >
                  Custom sizing, upholstery, or cable-cutout notes (optional)
                </label>
                <input
                  id="pdp-custom-note"
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="e.g. Extend length to 280 cm, add 2 brass power ports"
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-[#F8F7F4] border border-[#E4E1D8] rounded-md text-[#171715] placeholder:text-[#8C8A82] focus:outline-none focus:border-[#1F352B]"
                />
              </div>
            </div>

            {/* Quantity & CTA Row */}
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
                onClick={() =>
                  onAddToInquiry(
                    item,
                    selectedFinish,
                    quantity,
                    customNote.trim(),
                    false
                  )
                }
                className="flex-1 min-h-[42px] px-4 py-2 text-sm font-medium border border-[#1F352B] text-[#1F352B] hover:bg-[#F1EFE9] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add to Inquiry List
              </button>

              <button
                type="button"
                onClick={() =>
                  onAddToInquiry(
                    item,
                    selectedFinish,
                    quantity,
                    customNote.trim(),
                    true
                  )
                }
                className="flex-1 min-h-[42px] px-4 py-2 text-sm font-medium bg-[#1F352B] hover:bg-[#172820] text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Inquire Directly
              </button>
            </div>
          </div>
        </div>

        {/* Related Pieces */}
        {related.length > 0 && (
          <div className="space-y-6 pt-4 border-t border-[#E4E1D8]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-[#171715]">
                More in {item.division}
              </h2>
              <a
                href={divisionPath}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(divisionPath);
                }}
                className="text-xs font-medium text-[#1F352B] hover:underline underline-offset-4"
              >
                View all {item.division} →
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {related.map((rel) => {
                const relHref = buildProductUrl(rel.id);
                return (
                  <a
                    key={rel.id}
                    href={relHref}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(relHref);
                    }}
                    className="group bg-white border border-[#E4E1D8] rounded-lg overflow-hidden hover:shadow-md transition-all"
                  >
                    <div className="aspect-[4/3] bg-[#F3F1EC] border-b border-[#E4E1D8] overflow-hidden">
                      <CatalogVisual
                        image={rel.image}
                        alt={rel.name}
                        elevationType={rel.elevationType}
                        finish={rel.finishes[0] ?? 'Natural White Oak'}
                        dimensions={rel.dimensions}
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <div className="text-xs text-[#5C5B55]">{rel.category}</div>
                      <div className="text-sm font-semibold text-[#171715] group-hover:underline underline-offset-4">
                        {rel.name}
                      </div>
                      <div className="text-xs font-medium text-[#171715] tabular-nums">
                        From ${rel.guidePrice.toLocaleString()}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
