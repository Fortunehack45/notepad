import type { SVGProps } from 'react';

export function NoteFlowLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 28"
      fill="none"
      {...props}
    >
      <path
        d="M8.333 2.333v23.334M19.833 2.333v23.334M19.833 14h-11.5"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M29.5 25.667V14a5.833 5.833 0 0111.667 0v11.667"
        stroke="hsl(var(--primary))"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41.167 14V2.333"
        stroke="hsl(var(--primary))"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M51.002 14c0-6.44 5.227-11.667 11.666-11.667 6.44 0 11.667 5.227 11.667 11.667 0 6.44-5.227 11.667-11.667 11.667"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84.167 2.333v23.334M95.833 2.333l-11.666 23.334M84.167 25.667H95.83"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
