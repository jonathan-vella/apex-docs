import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-mono text-sm font-semibold uppercase tracking-[0.14em] text-fd-foreground">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            width="22"
            height="22"
            aria-hidden="true"
            className="text-fd-foreground"
          >
            <path
              d="M36 28H14a6 6 0 0 1-.84-11.94A8 8 0 0 1 28.8 14 6 6 0 0 1 36 20v0a6 6 0 0 1 0 8Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="20"
              y1="36"
              x2="34"
              y2="22"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="34" cy="22" r="2" fill="currentColor" opacity="0.7" />
          </svg>
          <span>APEX</span>
        </span>
      ),
    },
    links: [
      {
        text: "Docs",
        url: "/docs/",
        active: "nested-url",
      },
      {
        text: "Architecture Explorer",
        url: "/docs/architecture/explorer/",
      },
      {
        text: "Ecosystem",
        url: "/docs/reference/ecosystem/",
      },
    ],
    githubUrl: "https://github.com/jonathan-vella/apex-plugins",
  };
}
