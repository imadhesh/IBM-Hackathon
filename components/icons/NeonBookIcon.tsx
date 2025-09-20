import React from 'react';

export const NeonBookIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 120 120"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <defs>
      <filter id="neon-glow-main" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <linearGradient id="purple-grad-main" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#a855f7" />
        <stop offset="100%" stopColor="#d8b4fe" />
      </linearGradient>
       <linearGradient id="blue-grad-main" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#6366f1" />
        <stop offset="100%" stopColor="#a5b4fc" />
      </linearGradient>
    </defs>
    <g filter="url(#neon-glow-main)">
      {/* Open Book */}
      <path d="M60 15 L10 25 C10 25, 10 95, 10 95 L60 105 L110 95 C110 95, 110 25, 110 25 L60 15 Z" fill="none" stroke="url(#purple-grad-main)" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M60 15 V 105" fill="none" stroke="url(#purple-grad-main)" strokeWidth="6"/>
      {/* Lines on book */}
      <path d="M50 30 L20 35 M50 45 L20 50 M50 60 L20 65 M50 75 L20 80" stroke="url(#purple-grad-main)" strokeWidth="2.5" strokeLinecap="round" />
       <path d="M70 30 L100 35 M70 45 L100 50 M70 60 L100 65 M70 75 L100 80" stroke="url(#purple-grad-main)" strokeWidth="2.5" strokeLinecap="round" />

      {/* Pen */}
      <g transform="translate(10, -10) rotate(15, 60, 60)">
        <path d="M90 20 L40 70 L45 75 L95 25 Z" fill="url(#blue-grad-main)" stroke="white" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M40 70 L35 75" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" />
        <rect x="90" y="15" width="5" height="10" fill="url(#blue-grad-main)" stroke="white" strokeWidth="1" />
      </g>
    </g>
  </svg>
);