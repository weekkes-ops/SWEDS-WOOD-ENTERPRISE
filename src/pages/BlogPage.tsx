import {useMemo, useState} from 'react';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Category, Division, SHOWCASE_IMAGES} from '../data/catalog';
import {buildCategoryUrl} from '../lib/router';

interface BlogPageProps {
  onNavigate: (path: string) => void;
}

type BlogTopic = 'All' | 'Home Living' | 'Office Interiors' | 'Timber & Care';

interface BlogPost {
  id: string;
  topic: Exclude<BlogTopic, 'All'>;
  title: string;
  date: string;
  readTime: string;
  image: string;
  excerpt: string;
  paragraphs: string[];
  recommendedDivision: Division;
  recommendedCategory: Category;
}

const BLOG_POSTS: BlogPost[] = [
  {
    id: 'measure-room-solid-wood',
    topic: 'Home Living',
    title: 'Measuring Your Dining & Living Rooms Before Commissioning Solid Timber',
    date: 'December 2026',
    readTime: '4 min read',
    image: SHOWCASE_IMAGES.hero,
    excerpt:
      'Allow at least 90 cm of clearance around dining tables and platform beds so doors, chairs, and walkways remain effortless.',
    paragraphs: [
      'When ordering custom residential furniture, accurate wall-to-wall dimensions ensure each piece feels architecturally balanced inside the room rather than oversized or cramped.',
      'For six-to-eight seater dining sets, we recommend leaving 90 to 105 cm from the table edge to walls or sideboards so guests can slide armchairs back comfortably.',
      'In bedrooms, framing a solid walnut platform bed with 65 cm of side aisle space maintains balanced bedside table proportions while keeping natural light unobstructed.',
    ],
    recommendedDivision: 'Home Furniture',
    recommendedCategory: 'Dining',
  },
  {
    id: 'productive-office-fitout-freetown',
    topic: 'Office Interiors',
    title: 'Designing Productive Workplaces: Desks, Acoustic Workstations & Boardrooms',
    date: 'November 2026',
    readTime: '5 min read',
    image: SHOWCASE_IMAGES.officeConferenceWorkstation,
    excerpt:
      'How coordinated hardwood conference tables, cable-routed executive desks, and acoustic workstation clusters elevate Freetown offices.',
    paragraphs: [
      'Modern offices balance focused individual work bays with inviting collaborative boardrooms and calm reception foyers.',
      'At SWEDS WOOD ENTERPRISE, our conference tables and multi-bay workstations integrate concealed under-surface power channels and acoustic felt screens so cables remain out of sight.',
      'Pairing modular oak workstations with lockable continuous-grain lateral cabinets keeps daily documents secure while maintaining a unified architectural look across every floor.',
    ],
    recommendedDivision: 'Office Furniture',
    recommendedCategory: 'Conference Tables',
  },
  {
    id: 'caring-for-outdoor-teak',
    topic: 'Timber & Care',
    title: "Protecting Outdoor Furniture's & Natural Oil Finishes in Coastal Weather",
    date: 'October 2026',
    readTime: '3 min read',
    image: SHOWCASE_IMAGES.homeOutdoorTeak,
    excerpt:
      'Simple seasonal maintenance keeps plantation teak veranda seating and exterior dining tables resilient against sun and coastal rain.',
    paragraphs: [
      'Sussex and Freetown coastal terraces expose exterior furniture to bright sun, humidity, and heavy seasonal rain.',
      'Grade-A teak naturally contains protective oils, and a light wash with mild soap followed by fresh golden teak oil every six to twelve months preserves its warm tone.',
      'For indoor walnut, white oak, and ebonized ash pieces, wipe gently with a slightly damp soft cloth and avoid harsh ammonia cleaners to protect the hand-rubbed hardwax finish.',
    ],
    recommendedDivision: 'Home Furniture',
    recommendedCategory: "Outdoor Furniture's",
  },
  {
    id: 'choosing-timber-species-finish',
    topic: 'Timber & Care',
    title: 'Selecting White Oak, Smoked Walnut, Golden Teak, or Ebonized Ash',
    date: 'September 2026',
    readTime: '4 min read',
    image: SHOWCASE_IMAGES.serviceFitout,
    excerpt:
      'Compare grain character, tone warmth, and upholstery pairings when planning reception counters, desks, and living room suites.',
    paragraphs: [
      'Every timber species brings its own architectural mood: Natural White Oak opens smaller interiors with calm matte grain, while Smoked Walnut adds rich executive warmth.',
      'Reception tables with vertical fluted oak slats pair cleanly with honed stone ledges and warm bouclé reception chairs for welcoming corporate lobbies.',
      'Visit our showroom at 2 Sweds Free Avenue Sussex, Freetown, or book a sample consultation so our team can bring wood blocks and upholstery swatches directly to your site.',
    ],
    recommendedDivision: 'Office Furniture',
    recommendedCategory: 'Reception Tables',
  },
];

const TOPICS: BlogTopic[] = [
  'All',
  'Home Living',
  'Office Interiors',
  'Timber & Care',
];

export function BlogPage({onNavigate}: BlogPageProps) {
  const [selectedTopic, setSelectedTopic] = useState<BlogTopic>('All');
  const [activePostId, setActivePostId] = useState<string | null>(null);

  const filteredPosts = useMemo(
    () =>
      selectedTopic === 'All'
        ? BLOG_POSTS
        : BLOG_POSTS.filter((p) => p.topic === selectedTopic),
    [selectedTopic]
  );

  const activePost = activePostId
    ? BLOG_POSTS.find((p) => p.id === activePostId) ?? null
    : null;

  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        {/* Breadcrumb & Header */}
        <div className="border-b border-[#E4E1D8] pb-8 space-y-4">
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
            <span className="text-[#171715] font-medium">Blog</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-[#6B2D2B]">
                SWEDS WOOD ENTERPRISE · We think and build together
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171715] leading-tight">
                Workshop Journal &amp; Timber Guides
              </h1>
              <p className="text-sm sm:text-base text-[#5C5B55] leading-relaxed">
                Sizing guides, office planning insights, and solid wood care
                notes from our Freetown furniture workshop.
              </p>
            </div>

            <a
              href="/contact-us"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact-us');
              }}
              className="min-h-[42px] px-5 py-2 text-sm font-medium bg-[#6B2D2B] hover:bg-[#52211F] text-white rounded-md inline-flex items-center gap-2 whitespace-nowrap self-start"
            >
              <span>Consult Our Workshop</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {activePost ? (
          <article className="bg-white border border-[#E4E1D8] rounded-lg overflow-hidden">
            <div className="aspect-[16/7] w-full bg-[#EFECE5] border-b border-[#E4E1D8] overflow-hidden">
              <img
                src={activePost.image}
                alt={activePost.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-6 sm:p-10 max-w-3xl space-y-6">
              <button
                type="button"
                onClick={() => setActivePostId(null)}
                className="text-xs font-medium text-[#6B2D2B] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to All Articles</span>
              </button>

              <div className="space-y-3">
                <div className="text-xs text-[#5C5B55] flex items-center gap-2">
                  <span className="font-medium text-[#6B2D2B]">
                    {activePost.topic}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.readTime}</span>
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171715] leading-tight">
                  {activePost.title}
                </h2>
              </div>

              <div className="space-y-4 text-sm sm:text-base text-[#5C5B55] leading-relaxed">
                {activePost.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-6 border-t border-[#E4E1D8] flex flex-wrap items-center gap-3">
                <a
                  href={buildCategoryUrl(
                    activePost.recommendedDivision,
                    activePost.recommendedCategory
                  )}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(
                      buildCategoryUrl(
                        activePost.recommendedDivision,
                        activePost.recommendedCategory
                      )
                    );
                  }}
                  className="min-h-[42px] px-5 py-2 text-sm font-medium bg-[#6B2D2B] hover:bg-[#52211F] text-white rounded-md inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Browse {activePost.recommendedCategory}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="/contact-us"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/contact-us');
                  }}
                  className="min-h-[42px] px-5 py-2 text-sm font-medium border border-[#E4E1D8] text-[#171715] hover:border-[#171715] rounded-md inline-flex items-center whitespace-nowrap"
                >
                  Request Custom Sizing
                </a>
              </div>
            </div>
          </article>
        ) : (
          <>
            {/* Topic Filter Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              {TOPICS.map((topic) => {
                const active = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setSelectedTopic(topic)}
                    className={`min-h-[38px] px-4 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#6B2D2B] border-[#6B2D2B] text-white'
                        : 'bg-white border-[#E4E1D8] text-[#5C5B55] hover:text-[#171715] hover:border-[#171715]'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white border border-[#E4E1D8] rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="aspect-[16/10] w-full bg-[#EFECE5] border-b border-[#E4E1D8] overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="text-xs text-[#5C5B55] flex items-center gap-2">
                        <span className="font-medium text-[#6B2D2B]">
                          {post.topic}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.date}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h2 className="font-display text-2xl font-semibold text-[#171715] leading-snug">
                        {post.title}
                      </h2>
                      <p className="text-sm text-[#5C5B55] leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E4E1D8] flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActivePostId(post.id)}
                        className="text-xs font-semibold text-[#6B2D2B] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <a
                        href={buildCategoryUrl(
                          post.recommendedDivision,
                          post.recommendedCategory
                        )}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(
                            buildCategoryUrl(
                              post.recommendedDivision,
                              post.recommendedCategory
                            )
                          );
                        }}
                        className="text-xs text-[#5C5B55] hover:text-[#171715] hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        Explore {post.recommendedCategory} →
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
