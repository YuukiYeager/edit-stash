"use client";

import React from "react";

export function BrandLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="es-logo-bg"
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1B1F2D" />
          <stop offset="100%" stopColor="#090B10" />
        </linearGradient>
        <linearGradient
          id="es-logo-accent"
          x1="12"
          y1="10"
          x2="52"
          y2="54"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="50%" stopColor="#E11D48" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill="url(#es-logo-bg)"
        stroke="#E11D48"
        strokeOpacity="0.55"
        strokeWidth="2.5"
      />
      <path
        d="M16 42.5L32 50.5L48 42.5"
        stroke="#38BDF8"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.9"
      />
      <path
        d="M16 34.5L32 42.5L48 34.5"
        stroke="#F8FAFC"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.92"
      />
      <path
        d="M32 12L50 21.5L32 31L14 21.5L32 12Z"
        fill="url(#es-logo-accent)"
      />
      <path d="M29.5 17.5L37.5 21.5L29.5 25.5V17.5Z" fill="#FFF1F2" />
    </svg>
  );
}
