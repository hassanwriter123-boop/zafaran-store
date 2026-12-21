import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const S = (p: P) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p} />;

export const LogoMark = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden="true" {...p}>
    <path d="M24 46V26" stroke="#2f8a4e" strokeWidth="2.4" />
    <path d="M24 44C17 40 12 33 11 24c5 4 9 10 13 20zM24 44c7-4 12-11 13-20-5 4-9 10-13 20z" fill="#3fa564" />
    <path d="M24 44c-3-8-3-16 0-24 3 8 3 16 0 24z" fill="#2f8a4e" />
    <path d="M24 27C17 26 13 19 15 9c5 3 8 9 9 18z" fill="#9b6cc7" />
    <path d="M24 27c7-1 11-8 9-18-5 3-8 9-9 18z" fill="#9b6cc7" />
    <path d="M24 27c-4-6-4-14 0-21 4 7 4 15 0 21z" fill="#7b4aa8" />
    <path d="M24 24c-1-6-3-10-7-13M24 24c0-6 0-11 0-15M24 24c1-6 3-10 7-13" stroke="#e0331b" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    <circle cx="17" cy="11" r="1.6" fill="#f2b33d" /><circle cx="24" cy="8.5" r="1.6" fill="#f2b33d" /><circle cx="31" cy="11" r="1.6" fill="#f2b33d" />
  </svg>
);

export const WhatsAppIcon = (p: P) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z" /></svg>
);
export const CartIcon = (p: P) => <S {...p}><path d="M6 6h15l-1.5 9h-12z" /><path d="M6 6 5 3H2" /><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /></S>;
export const HeartIcon = (p: P) => <S {...p}><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" /></S>;
export const HomeIcon = (p: P) => <S {...p}><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z" /></S>;
export const GridIcon = (p: P) => <S {...p}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></S>;
export const BoxIcon = (p: P) => <S {...p}><path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="m3 8 9 5 9-5M12 13v8" /></S>;
export const TruckIcon = (p: P) => <S {...p}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></S>;
export const CashIcon = (p: P) => <S {...p}><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></S>;
export const ReturnIcon = (p: P) => <S {...p}><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></S>;
export const ChatIcon = (p: P) => <S {...p}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></S>;
export const ChevronRight = (p: P) => <S strokeWidth={2.4} width={20} height={20} {...p}><path d="M9 6l6 6-6 6" /></S>;
export const ChevronLeft = (p: P) => <S strokeWidth={2.4} width={20} height={20} {...p}><path d="M15 6l-6 6 6 6" /></S>;
export const CheckIcon = (p: P) => <S strokeWidth={3} {...p}><path d="M5 12l5 5L20 7" /></S>;
