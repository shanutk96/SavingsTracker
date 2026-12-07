import React from 'react';

const BrandLogo = ({ size = 30, className = '', style = {} }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        width={size}
        height={size}
        fill="none"
        aria-hidden="true"
        className={className}
        style={{
            display: 'block',
            flexShrink: 0,
            color: 'var(--color-primary)',
            transition: 'color var(--transition-theme)',
            ...style,
        }}
    >
        <path
            d="M 20 82.5 H 64.5 A 14.5 14.5 0 0 0 64.5 53.5 H 34.5 A 14.5 14.5 0 0 1 34.5 24.5 H 77 M 63 10.5 L 77 24.5 L 63 38.5"
            stroke="currentColor"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
);

export default BrandLogo;
