import {useEffect, useState} from 'react';
import {ArrowRight, ChevronLeft, ChevronRight} from 'lucide-react';
import {Category, Division, SHOWCASE_IMAGES} from '../data/catalog';
import {buildCategoryUrl} from '../lib/router';

interface HeroSlide {
  id: string;
  image: string;
  division: Division;
  category: Category;
  title: string;
  subtitle: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-dining',
    image: SHOWCASE_IMAGES.hero,
    division: 'Home Furniture',
    category: 'Dining',
    title: 'Solid European Oak Dining Collection',
    subtitle: 'Full-stave plank dining tables and sculpted armchairs',
  },
  {
    id: 'slide-bed',
    image: SHOWCASE_IMAGES.homeBed,
    division: 'Home Furniture',
    category: 'Bed',
    title: 'Krona Joinery Platform Beds',
    subtitle: 'Handcrafted mortise-and-tenon walnut bedroom frames',
  },
  {
    id: 'slide-living',
    image: SHOWCASE_IMAGES.homeLivingOutdoor,
    division: 'Home Furniture',
    category: 'Living Rooms',
    title: 'Architectural Living Room Seating',
    subtitle: 'Exposed oak cradle sofas and monolithic timber coffee tables',
  },
  {
    id: 'slide-outdoor',
    image: SHOWCASE_IMAGES.homeOutdoorTeak,
    division: 'Home Furniture',
    category: "Outdoor Furniture's",
    title: "Weather-Treated Teak Outdoor Furniture's",
    subtitle: 'Grade-A plantation teak terrace benches and garden lounges',
  },
  {
    id: 'slide-decor',
    image: SHOWCASE_IMAGES.homeDecorations,
    division: 'Home Furniture',
    category: 'Decorations',
    title: 'Hand-Turned Timber Decorations',
    subtitle: 'Arched walnut mirrors, fluted display plinths, and carved vessels',
  },
  {
    id: 'slide-desk',
    image: SHOWCASE_IMAGES.officeDeskChair,
    division: 'Office Furniture',
    category: 'Desks',
    title: 'Monolith Executive Desks',
    subtitle: 'Solid hardwood writing desks with concealed cable routing',
  },
  {
    id: 'slide-chair',
    image: SHOWCASE_IMAGES.officeErgonomicChair,
    division: 'Office Furniture',
    category: 'Chairs',
    title: 'Bentwood Ergonomic Office Chairs',
    subtitle: 'Molded walnut shells with tailored full-grain leather seating',
  },
  {
    id: 'slide-conference',
    image: SHOWCASE_IMAGES.officeConferenceWorkstation,
    division: 'Office Furniture',
    category: 'Conference Tables',
    title: 'Boardroom Conference Tables',
    subtitle: 'Full-length solid timber tables with flush power and data wells',
  },
  {
    id: 'slide-workstation',
    image: SHOWCASE_IMAGES.officeConferenceWorkstation,
    division: 'Office Furniture',
    category: 'Workstation',
    title: 'Modular Acoustic Workstations',
    subtitle: 'Multi-bay oak desk clusters with integrated power spines',
  },
  {
    id: 'slide-cabinets',
    image: SHOWCASE_IMAGES.officeCabinetsCredenza,
    division: 'Office Furniture',
    category: 'Cabinets',
    title: 'Continuous-Grain Office Cabinets',
    subtitle: 'Lockable lateral filing credenzas with recessed shadow pulls',
  },
  {
    id: 'slide-reception-chairs',
    image: SHOWCASE_IMAGES.officeReceptionCabinet,
    division: 'Office Furniture',
    category: 'Reception Chairs',
    title: 'Timber & Bouclé Reception Chairs',
    subtitle: 'Welcoming architectural lounge seating for corporate lobbies',
  },
  {
    id: 'slide-reception-tables',
    image: SHOWCASE_IMAGES.officeReceptionCabinet,
    division: 'Office Furniture',
    category: 'Reception Tables',
    title: 'Fluted Hardwood Reception Tables',
    subtitle: 'Statement front-of-house desks with honed stone ledges',
  },
];

interface HeroCarouselProps {
  onSelectCategory: (division: Division, category: Category) => void;
}

export function HeroCarousel({onSelectCategory}: HeroCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const currentSlide = HERO_SLIDES[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <div
      className="relative h-full min-h-[340px] sm:min-h-[440px] w-full rounded-lg overflow-hidden border border-[#E4E1D8] bg-[#171715]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="SWEDS WOOD ENTERPRISE featured furniture showcase"
    >
      {/* Crossfading Slide Images */}
      {HERO_SLIDES.map((slide, index) => {
        const isActive = index === activeIndex;
        const failed = failedSlides[slide.id];
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {!failed ? (
              <img
                src={slide.image}
                alt={`${slide.title} — ${slide.category}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedSlides((prev) => ({...prev, [slide.id]: true}))
                }
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-[#242320] flex items-center justify-center p-8 text-center text-[#F8F7F4]">
                <div>
                  <div className="font-display text-2xl font-semibold">
                    {slide.title}
                  </div>
                  <p className="mt-1 text-sm text-[#E5C8BF]">{slide.subtitle}</p>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Measured Bottom Scrim */}
      <div
        className="absolute inset-0 z-20 bg-gradient-to-t from-black/85 via-black/25 to-transparent pointer-events-none"
        aria-hidden="true"
      />

      {/* Previous / Next Slide Controls */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous slide"
          className="w-10 h-10 flex items-center justify-center rounded-md bg-black/55 hover:bg-black/80 text-white border border-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next slide"
          className="w-10 h-10 flex items-center justify-center rounded-md bg-black/55 hover:bg-black/80 text-white border border-white/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Caption & Direct Category Link */}
      <div className="absolute inset-x-0 bottom-0 z-30 p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs text-[#E5C8BF] font-medium">
              {currentSlide.division} · {currentSlide.category}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
              {currentSlide.title}
            </h2>
            <p className="text-xs sm:text-sm text-white/85 max-w-md">
              {currentSlide.subtitle}
            </p>
          </div>

          <a
            href={buildCategoryUrl(currentSlide.division, currentSlide.category)}
            onClick={(e) => {
              e.preventDefault();
              onSelectCategory(currentSlide.division, currentSlide.category);
            }}
            className="min-h-[40px] px-4 py-2 text-xs font-medium bg-white hover:bg-[#F1EFE9] text-[#171715] rounded-md transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-end"
          >
            <span>Explore {currentSlide.category}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        {/* Hairline Slide Selector Bars */}
        <div
          className="flex items-center gap-1.5"
          role="tablist"
          aria-label="Choose showcase slide"
        >
          {HERO_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View ${slide.category} slide`}
                onClick={() => setActiveIndex(idx)}
                className="py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xs"
              >
                <span
                  className={`block h-1 rounded-xs transition-all duration-200 ${
                    active ? 'w-7 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
