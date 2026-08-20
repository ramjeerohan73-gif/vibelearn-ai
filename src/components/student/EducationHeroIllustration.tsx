import React from 'react'

export function EducationHeroIllustration() {
  return (
    <div className="education-hero-illustration">
      <svg viewBox="0 0 600 500" className="illustration-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Background subtle glow */}
        <defs>
          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="blur"/>
            <feOffset in="blur" dx="0" dy="8" result="offsetBlur"/>
            <feComponentTransfer>
              <feFuncA type="linear" slope="0.15"/>
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="offsetBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Light Bulb - Top Left */}
        <g className="element light-bulb" filter="url(#softShadow)">
          <circle cx="80" cy="70" r="25" fill="#FEF08A" stroke="#EAB308" strokeWidth="2"/>
          <path d="M80 95 L80 105" stroke="#EAB308" strokeWidth="3" strokeLinecap="round"/>
          <path d="M70 60 Q80 45 90 60" stroke="#FBBF24" strokeWidth="2" fill="none"/>
          <path d="M65 70 Q80 50 95 70" stroke="#FBBF24" strokeWidth="2" fill="none"/>
          {/* Glow effect */}
          <circle cx="80" cy="70" r="35" fill="#FEF08A" opacity="0.2" className="bulb-glow"/>
        </g>

        {/* Graduation Cap - Center Top */}
        <g className="element graduation-cap" filter="url(#softShadow)">
          <polygon points="250,30 350,30 300,80" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="2"/>
          <rect x="280" y="75" width="40" height="15" fill="#1E3A8A" rx="2"/>
          <circle cx="300" cy="82" r="4" fill="#FBBF24"/>
          <path d="M300 82 L300 95" stroke="#FBBF24" strokeWidth="2"/>
        </g>

        {/* Open Book - Center Focus */}
        <g className="element open-book" filter="url(#softShadow)">
          {/* Book cover */}
          <path d="M200 200 L300 180 L400 200 L400 280 L300 260 L200 280 Z" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2"/>
          {/* Left page */}
          <path d="M205 205 L295 188 L295 255 L205 272 Z" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1"/>
          {/* Right page */}
          <path d="M305 188 L395 205 L395 272 L305 255 Z" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="1"/>
          {/* Book spine */}
          <rect x="295" y="180" width="10" height="80" fill="#7C3AED" rx="1"/>
          {/* Text lines on pages */}
          <line x1="215" y1="220" x2="285" y2="215" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
          <line x1="215" y1="235" x2="285" y2="230" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
          <line x1="215" y1="250" x2="270" y2="245" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
          <line x1="315" y1="215" x2="385" y2="220" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
          <line x1="315" y1="230" x2="385" y2="235" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
          <line x1="315" y1="245" x2="370" y2="250" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
        </g>

        {/* Stack of Books - Right Side */}
        <g className="element books-stack" filter="url(#softShadow)">
          {/* Bottom book - Red */}
          <rect x="420" y="280" width="80" height="15" fill="#EF4444" stroke="#DC2626" strokeWidth="2" rx="2"/>
          {/* Middle book - Yellow */}
          <rect x="425" y="265" width="70" height="15" fill="#FBBF24" stroke="#F59E0B" strokeWidth="2" rx="2"/>
          {/* Top book - Purple */}
          <rect x="430" y="250" width="60" height="15" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2" rx="2"/>
        </g>

        {/* Pencil - Floating near books */}
        <g className="element pencil" filter="url(#softShadow)">
          <rect x="480" y="220" width="8" height="60" fill="#FBBF24" stroke="#F59E0B" strokeWidth="1" rx="1" transform="rotate(30, 484, 250)"/>
          <polygon points="484,210 480,220 488,220" fill="#EC4899" transform="rotate(30, 484, 250)"/>
          <rect x="483" y="270" width="2" height="10" fill="#F472B6" transform="rotate(30, 484, 250)"/>
        </g>

        {/* Calendar - Left Side */}
        <g className="element calendar" filter="url(#softShadow)">
          <rect x="50" y="220" width="60" height="70" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" rx="4"/>
          <rect x="50" y="220" width="60" height="20" fill="#8B5CF6" rx="4"/>
          <rect x="50" y="235" width="60" height="5" fill="#8B5CF6"/>
          <circle cx="65" cy="260" r="8" fill="#10B981" opacity="0.2"/>
          <path d="M62 260 L64 263 L68 257" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </g>

        {/* Pen Holder - Bottom Left */}
        <g className="element pen-holder" filter="url(#softShadow)">
          <rect x="60" y="350" width="50" height="40" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2" rx="3"/>
          <rect x="70" y="320" width="6" height="35" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="1" rx="1"/>
          <rect x="82" y="315" width="6" height="40" fill="#FBBF24" stroke="#F59E0B" strokeWidth="1" rx="1"/>
          <rect x="94" y="325" width="4" height="30" fill="#1E40AF" stroke="#1E3A8A" strokeWidth="1" rx="1"/>
        </g>

        {/* Magnifying Glass - Below pen holder */}
        <g className="element magnifying-glass" filter="url(#softShadow)">
          <circle cx="130" cy="400" r="25" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="3"/>
          <circle cx="130" cy="400" r="18" fill="#E0E7FF" opacity="0.5"/>
          <rect x="145" y="415" width="8" height="25" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2" rx="2" transform="rotate(45, 145, 415)"/>
        </g>

        {/* Scroll - Bottom Center */}
        <g className="element scroll" filter="url(#softShadow)">
          <rect x="250" y="380" width="100" height="60" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2" rx="3"/>
          <rect x="245" y="375" width="15" height="70" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2" rx="4"/>
          <rect x="340" y="375" width="15" height="70" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2" rx="4"/>
          <line x1="270" y1="395" x2="330" y2="395" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
          <line x1="270" y1="410" x2="320" y2="410" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
          <line x1="270" y1="425" x2="310" y2="425" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round"/>
        </g>

        {/* Pie Chart - Bottom Right */}
        <g className="element pie-chart" filter="url(#softShadow)">
          <circle cx="480" cy="380" r="35" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="2"/>
          <path d="M480 380 L480 345 A35 35 0 0 1 515 380 Z" fill="#FBBF24"/>
          <path d="M480 380 L515 380 A35 35 0 0 1 495 412 Z" fill="#EC4899"/>
          <path d="M480 380 L495 412 A35 35 0 0 1 465 412 Z" fill="#8B5CF6"/>
          <path d="M480 380 L465 412 A35 35 0 0 1 480 345 Z" fill="#3B82F6"/>
        </g>

        {/* Plant - Bottom Right Corner */}
        <g className="element plant" filter="url(#softShadow)">
          <rect x="520" y="420" width="30" height="25" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2" rx="3"/>
          <path d="M535 420 Q545 400 535 385" stroke="#10B981" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d="M535 420 Q525 400 535 390" stroke="#10B981" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <ellipse cx="535" cy="385" rx="8" ry="12" fill="#10B981" opacity="0.8"/>
          <ellipse cx="525" cy="390" rx="6" ry="10" fill="#10B981" opacity="0.8"/>
          <ellipse cx="545" cy="395" rx="5" ry="8" fill="#10B981" opacity="0.8"/>
        </g>

        {/* Floating Particles */}
        <g className="particles">
          <circle cx="150" cy="150" r="4" fill="#8B5CF6" opacity="0.6" className="particle"/>
          <circle cx="450" cy="120" r="3" fill="#FBBF24" opacity="0.5" className="particle"/>
          <circle cx="380" cy="320" r="5" fill="#EC4899" opacity="0.4" className="particle"/>
          <circle cx="220" cy="350" r="3" fill="#10B981" opacity="0.5" className="particle"/>
          <circle cx="500" cy="300" r="4" fill="#3B82F6" opacity="0.6" className="particle"/>
          <circle cx="180" cy="280" r="3" fill="#FBBF24" opacity="0.4" className="particle"/>
        </g>
      </svg>
    </div>
  )
}
