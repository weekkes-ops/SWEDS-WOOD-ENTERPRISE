import {useEffect, useState} from 'react';
import {
  ElevationType,
  TIMBER_FINISH_SWATCHES,
  TimberFinish,
} from '../data/catalog';

interface ElevationProps {
  type: ElevationType;
  finish: TimberFinish;
  dimensions: string;
}

export function FurnitureElevation({
  type,
  finish,
  dimensions,
}: ElevationProps) {
  const tone = TIMBER_FINISH_SWATCHES[finish] ?? TIMBER_FINISH_SWATCHES['Natural White Oak'];
  const stroke = '#2A2825';

  return (
    <div
      className="relative w-full h-full flex items-center justify-center bg-[#F3F1EC] overflow-hidden select-none"
      aria-label={`Architectural elevation drawing: ${type}`}
    >
      {/* Subtle architectural drafting grid */}
      <svg
        className="w-full h-full"
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id={`grid-${type}`}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#E4E0D6"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="400" height="300" fill={`url(#grid-${type})`} />

        {/* Baseline floor datum */}
        <line
          x1="36"
          y1="238"
          x2="364"
          y2="238"
          stroke="#C7C2B6"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {type === 'bed' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Headboard */}
            <rect x="85" y="92" width="230" height="72" fill={tone.hex} />
            <line x1="85" y1="114" x2="315" y2="114" stroke={tone.grain} strokeWidth="1" />
            {/* Mattress */}
            <rect x="92" y="148" width="216" height="44" fill="#FAF9F6" />
            <rect x="108" y="132" width="84" height="18" rx="2" fill="#EFECE5" />
            <rect x="208" y="132" width="84" height="18" rx="2" fill="#EFECE5" />
            {/* Frame rail & legs */}
            <rect x="82" y="190" width="236" height="18" fill={tone.hex} />
            <rect x="92" y="208" width="14" height="30" fill={tone.grain} />
            <rect x="294" y="208" width="14" height="30" fill={tone.grain} />
          </g>
        )}

        {type === 'dining' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Chairs behind */}
            <path d="M120 112 H156 V164 H120 Z" fill={tone.hex} />
            <path d="M244 112 H280 V164 H244 Z" fill={tone.hex} />
            {/* Dining top */}
            <rect x="68" y="148" width="264" height="14" fill={tone.hex} />
            <rect x="84" y="162" width="232" height="10" fill={tone.grain} />
            {/* Legs */}
            <rect x="88" y="172" width="12" height="66" fill={tone.hex} />
            <rect x="300" y="172" width="12" height="66" fill={tone.hex} />
            {/* Chair seats */}
            <line x1="126" y1="172" x2="126" y2="238" />
            <line x1="150" y1="172" x2="150" y2="238" />
            <line x1="250" y1="172" x2="250" y2="238" />
            <line x1="274" y1="172" x2="274" y2="238" />
          </g>
        )}

        {type === 'living' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Timber cradle sofa */}
            <rect x="68" y="138" width="264" height="72" fill={tone.hex} />
            <rect x="82" y="122" width="76" height="46" fill="#EFECE5" />
            <rect x="162" y="122" width="76" height="46" fill="#EFECE5" />
            <rect x="242" y="122" width="76" height="46" fill="#EFECE5" />
            <rect x="82" y="168" width="236" height="24" fill="#FAF9F6" />
            <rect x="78" y="210" width="12" height="28" fill={tone.grain} />
            <rect x="310" y="210" width="12" height="28" fill={tone.grain} />
          </g>
        )}

        {type === 'outdoor' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Slatted teak bench/daybed */}
            <rect x="64" y="134" width="272" height="12" fill={tone.hex} />
            <rect x="64" y="152" width="272" height="12" fill={tone.hex} />
            <rect x="80" y="164" width="240" height="24" fill="#ECEAE3" />
            <rect x="64" y="188" width="272" height="14" fill={tone.hex} />
            <rect x="74" y="202" width="14" height="36" fill={tone.grain} />
            <rect x="312" y="202" width="14" height="36" fill={tone.grain} />
            <line x1="120" y1="134" x2="120" y2="164" />
            <line x1="280" y1="134" x2="280" y2="164" />
          </g>
        )}

        {type === 'decorations' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Sculptural wooden mirror */}
            <rect x="104" y="70" width="110" height="146" rx="55" fill={tone.hex} />
            <rect x="114" y="80" width="90" height="126" rx="45" fill="#FAF9F6" />
            <line x1="136" y1="110" x2="166" y2="86" stroke="#D7D3C9" strokeWidth="1.2" />
            {/* Turned timber plinth & vessel */}
            <rect x="242" y="148" width="56" height="90" fill={tone.hex} />
            <path d="M254 148 C250 124, 290 124, 286 148 Z" fill={tone.grain} />
          </g>
        )}

        {type === 'desk' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Slab top + drawers */}
            <rect x="62" y="136" width="276" height="16" fill={tone.hex} />
            <rect x="74" y="152" width="252" height="18" fill={tone.grain} />
            <line x1="164" y1="152" x2="164" y2="170" />
            <line x1="236" y1="152" x2="236" y2="170" />
            {/* Twin monolith legs */}
            <rect x="86" y="170" width="44" height="68" fill={tone.hex} />
            <rect x="270" y="170" width="44" height="68" fill={tone.hex} />
          </g>
        )}

        {type === 'chair' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Molded wooden shell */}
            <path d="M158 76 C158 64, 242 64, 242 76 L248 156 C248 168, 152 168, 152 156 Z" fill={tone.hex} />
            {/* Leather cushion */}
            <rect x="164" y="84" width="72" height="58" rx="4" fill="#2A2927" />
            <rect x="158" y="148" width="84" height="18" rx="4" fill="#2A2927" />
            {/* Aluminum column & 5-star base */}
            <rect x="195" y="168" width="10" height="44" fill="#B8B6B0" />
            <path d="M195 212 L148 232 M205 212 L252 232 M200 212 V234" stroke={stroke} strokeWidth="2" />
            <circle cx="148" cy="235" r="3" fill={stroke} />
            <circle cx="200" cy="236" r="3" fill={stroke} />
            <circle cx="252" cy="235" r="3" fill={stroke} />
          </g>
        )}

        {type === 'conference' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Long architectural conference slab */}
            <rect x="44" y="146" width="312" height="14" fill={tone.hex} />
            {/* Flush power ports */}
            <rect x="122" y="146" width="26" height="4" fill="#2A2825" />
            <rect x="252" y="146" width="26" height="4" fill="#2A2825" />
            {/* Structural trestle legs */}
            <rect x="86" y="160" width="18" height="78" fill={tone.grain} />
            <rect x="191" y="160" width="18" height="78" fill={tone.grain} />
            <rect x="296" y="160" width="18" height="78" fill={tone.grain} />
            <line x1="95" y1="202" x2="305" y2="202" stroke={tone.grain} strokeWidth="3" />
          </g>
        )}

        {type === 'workstation' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Acoustic divider panels */}
            <rect x="64" y="102" width="272" height="54" fill="#DCD9D0" />
            <line x1="200" y1="102" x2="200" y2="238" stroke={stroke} strokeWidth="1.5" />
            {/* Twin desktop surfaces */}
            <rect x="52" y="156" width="296" height="12" fill={tone.hex} />
            {/* Side legs & pedestals */}
            <rect x="60" y="168" width="12" height="70" fill={tone.grain} />
            <rect x="150" y="168" width="42" height="56" fill={tone.hex} />
            <rect x="208" y="168" width="42" height="56" fill={tone.hex} />
            <rect x="328" y="168" width="12" height="70" fill={tone.grain} />
          </g>
        )}

        {type === 'cabinet' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Architectural credenza body */}
            <rect x="68" y="118" width="264" height="88" fill={tone.hex} />
            <line x1="134" y1="118" x2="134" y2="206" />
            <line x1="200" y1="118" x2="200" y2="206" />
            <line x1="266" y1="118" x2="266" y2="206" />
            {/* Flush shadow pulls */}
            <line x1="126" y1="134" x2="126" y2="150" stroke={tone.grain} strokeWidth="2" />
            <line x1="142" y1="134" x2="142" y2="150" stroke={tone.grain} strokeWidth="2" />
            <line x1="258" y1="134" x2="258" y2="150" stroke={tone.grain} strokeWidth="2" />
            <line x1="274" y1="134" x2="274" y2="150" stroke={tone.grain} strokeWidth="2" />
            {/* Plinth base */}
            <rect x="82" y="206" width="14" height="32" fill={tone.grain} />
            <rect x="304" y="206" width="14" height="32" fill={tone.grain} />
          </g>
        )}

        {type === 'reception-chair' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Bouclé lounge upholstery */}
            <path d="M126 106 C126 84, 274 84, 274 106 L268 176 H132 Z" fill="#EFECE5" />
            <rect x="122" y="164" width="156" height="24" rx="6" fill="#FAF9F6" />
            {/* Sculpted timber cradle */}
            <path d="M114 186 H286" stroke={tone.hex} strokeWidth="7" strokeLinecap="round" />
            <line x1="138" y1="188" x2="124" y2="238" stroke={tone.grain} strokeWidth="6" strokeLinecap="round" />
            <line x1="262" y1="188" x2="276" y2="238" stroke={tone.grain} strokeWidth="6" strokeLinecap="round" />
          </g>
        )}

        {type === 'reception-table' && (
          <g stroke={stroke} strokeWidth="1.6" strokeLinejoin="round">
            {/* Stone transaction cap */}
            <rect x="60" y="106" width="280" height="10" fill="#DCD9D0" />
            {/* Fluted solid timber body */}
            <rect x="64" y="116" width="272" height="114" fill={tone.hex} />
            {Array.from({length: 16}).map((_, i) => (
              <line
                key={i}
                x1={78 + i * 16}
                y1="116"
                x2={78 + i * 16}
                y2="230"
                stroke={tone.grain}
                strokeWidth="1"
              />
            ))}
            <rect x="72" y="230" width="256" height="8" fill={tone.grain} />
          </g>
        )}

        {/* Dimension spec callout at bottom */}
        <text
          x="200"
          y="270"
          textAnchor="middle"
          fill="#6C6A63"
          fontSize="10"
          fontFamily="IBM Plex Mono, monospace"
        >
          {dimensions}
        </text>
      </svg>
    </div>
  );
}

interface CatalogVisualProps {
  image?: string;
  alt: string;
  elevationType: ElevationType;
  finish: TimberFinish;
  dimensions: string;
  forceElevation?: boolean;
}

export function CatalogVisual({
  image,
  alt,
  elevationType,
  finish,
  dimensions,
  forceElevation = false,
}: CatalogVisualProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  if (!image || failed || forceElevation) {
    return (
      <FurnitureElevation
        type={elevationType}
        finish={finish}
        dimensions={dimensions}
      />
    );
  }

  return (
    <img
      src={image}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
    />
  );
}
