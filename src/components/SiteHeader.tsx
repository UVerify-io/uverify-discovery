import { Link } from 'react-router';
import Logo from '../assets/uverify.svg';

export default function SiteHeader() {
  return (
    <div className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 h-16 backdrop-blur-md">
      <Link to="/" className="flex items-center gap-2.5 group">
        <img
          src={Logo}
          alt="UVerify Logo"
          className="w-10 h-10 md:w-12 md:h-12 transition-[filter] duration-300 group-hover:animate-logo-glow"
        />
        <p className="font-bold text-base md:text-lg text-white uppercase tracking-wide group-hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.7)] transition-[filter] duration-300">
          UVerify
        </p>
      </Link>
      <a
        href="https://app.uverify.io"
        className="flex items-center gap-1.5 h-10 border border-cyan-400/40 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 px-3.5 text-sm font-medium text-white/90 transition-all duration-200"
      >
        Launch App
        <svg
          className="w-4 h-4"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
          />
        </svg>
      </a>
    </div>
  );
}
