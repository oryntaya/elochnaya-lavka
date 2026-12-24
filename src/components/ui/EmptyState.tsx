import type { ReactNode, Ref } from "react";

export type EmptyArt = "search" | "cart" | "gift" | "lost";

const ART: Record<EmptyArt, ReactNode> = {
  // ёлочный шар с лупой
  search: (
    <>
      <circle cx="50" cy="56" r="26" fill="var(--color-accent)" />
      <rect x="43" y="22" width="14" height="10" rx="2" fill="var(--color-gold)" />
      <circle cx="72" cy="74" r="14" fill="var(--color-surface)" stroke="var(--color-text)" strokeWidth="4" />
      <path d="m82 84 10 10" stroke="var(--color-text)" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  // пустая ёлка без игрушек
  cart: (
    <>
      <path d="M50 8 72 38H60l18 24H64l20 26H16l20-26H22l18-24H28z" fill="none" stroke="var(--color-text)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M45 88h10v8H45z" fill="var(--color-text)" />
      <circle cx="50" cy="8" r="5" fill="var(--color-gold)" />
    </>
  ),
  // подарок
  gift: (
    <>
      <rect x="18" y="44" width="64" height="46" rx="4" fill="var(--color-accent)" />
      <rect x="14" y="34" width="72" height="14" rx="3" fill="var(--color-accent)" />
      <path d="M44 34h12v56H44z" fill="var(--color-gold)" />
      <path d="M50 33C38 8 18 24 34 32q8 4 16 1c8 3 12 1 16-1 16-8-4-24-16 1z" fill="none" stroke="var(--color-gold)" strokeWidth="4" strokeLinejoin="round" />
    </>
  ),
  // снежинка
  lost: (
    <path
      d="M50 10v80M15 30l70 40M15 70l70-40M40 16l10 10 10-10M40 84l10-10 10 10M16 44l14-4-4-14M84 56l-14 4 4 14M16 56l14 4-4 14M84 44l-14-4 4-14"
      fill="none" stroke="var(--color-star)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
    />
  ),
};

interface Props {
  art: EmptyArt;
  title: string;
  level?: "h1" | "h2";
  eyebrow?: string;
  children: ReactNode;
  action: ReactNode;
  titleRef?: Ref<HTMLHeadingElement>;
}

export function EmptyState({ art, title, level: Title = "h1", eyebrow, children, action, titleRef }: Props) {
  return (
    <div className="container narrow empty">
      <svg className="empty-art" viewBox="0 0 100 100" aria-hidden="true">{ART[art]}</svg>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Title className="empty-title" ref={titleRef} tabIndex={titleRef ? -1 : undefined}>{title}</Title>
      {children}
      <div className="empty-action">{action}</div>
    </div>
  );
}
