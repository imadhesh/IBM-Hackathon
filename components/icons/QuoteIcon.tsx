
import React from 'react';

export const QuoteIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg"
        width="24" 
        height="24" 
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
    >
        <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2-1.25 0-2 .75-2 2v2h-3v4h3v5Z"/>
        <path d="M14 21c3 0 7-1 7-8V5c0-1.25-.75-2-2-2-1.25 0-2 .75-2 2v2h-3v4h3v5Z"/>
    </svg>
);
