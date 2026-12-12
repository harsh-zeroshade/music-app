import { Link } from 'react-router-dom';
import UserChip from './UserChip';

export default function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between bg-sp-900/95 px-4 py-3 backdrop-blur-xl md:hidden">
      <Link to="/" className="flex items-center gap-2">
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden>
          <circle cx="16" cy="16" r="16" fill="#CF0F47" />
          <path
            d="M22.5 20.5c-3.5-2.1-8.5-2.3-11.5-1.3-.4.1-.8-.1-.9-.5-.1-.4.1-.8.5-.9 3.4-1.1 9-.8 12.9 1.5.4.2.5.7.3 1.1-.2.4-.9.3-1.3.1zm1-3.2C20 15 14 14.7 10.3 15.9c-.5.1-1-.1-1.1-.6-.1-.5.1-1 .6-1.1C14 12.9 20.6 13.3 24 15.6c.4.3.6.8.3 1.3-.3.4-.8.6-1.3.3-.2 0-.3-.2-.5-.4v.5zm.1-3.4C19.4 11.4 12 11 7.5 12.4c-.6.2-1.2-.2-1.4-.8-.2-.6.2-1.2.8-1.4C11.6 8.6 19.8 9 25 11.5c.5.3.7.9.5 1.4-.3.5-.9.7-1.4.5l-.5-.5v.4z"
            fill="#000"
          />
        </svg>
        <span className="font-display text-lg font-bold tracking-tight text-white">Musium</span>
      </Link>
      <UserChip compact />
    </header>
  );
}
