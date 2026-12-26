import About from './pages/About';
import BlogTeaser, { type TeaserPost } from './pages/BlogTeaser';
import Contact from './pages/Contact';
import DeveloperDocs from './pages/DeveloperDocs';
import Features from './pages/Features';
import Roadmap from './pages/Roadmap';
import Statistics from './pages/Statistics';
import HowItWorks from './pages/HowItWorks';
import UseCases from './pages/UseCases';
import Logo from './assets/uverify.svg';
import { Link } from 'react-router';
import { useIsHydrated } from './lib/useIsHydrated';
import type { MetaFunction } from 'react-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getAllPosts } from './lib/blog.server';
import { pageMeta, SITE_URL } from './lib/siteMeta';

const DESCRIPTION =
  'UVerify records tamper-proof fingerprints of verifiable products, laboratory reports, digital product passports, agent receipts or any other document that needs file integrity on Cardano. Every certificate is a fully interactive decentralized app: shareable, instantly verifiable, and permanent.';

export const meta: MetaFunction = () => [
  ...pageMeta({
    title: 'UVerify | Prove authenticity. Forever.',
    description: DESCRIPTION,
    path: '/',
  }),
  {
    'script:ld+json': {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: 'UVerify',
          url: SITE_URL,
          logo: `${SITE_URL}/uverify.png`,
          email: 'hello@uverify.io',
          sameAs: [
            'https://github.com/UVerify-io',
            'https://x.com/uvfyhq',
            'https://www.linkedin.com/company/uverify-io',
          ],
        },
        {
          '@type': 'WebSite',
          name: 'UVerify',
          url: SITE_URL,
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
        {
          '@type': 'WebApplication',
          name: 'UVerify',
          url: 'https://app.uverify.io',
          description: DESCRIPTION,
          applicationCategory: 'SecurityApplication',
          operatingSystem: 'Any',
          softwareHelp: 'https://docs.uverify.io',
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
      ],
    },
  },
];

// Teaser cards only use post-specific covers; the generic /og-image.png
// fallback some posts declare would read as a stale brand placeholder
function toTeasers(
  posts: {
    slug: string;
    frontmatter: {
      title: string;
      description: string;
      publishedAt: string;
      ogImage?: string;
    };
    readingTime: number;
  }[],
): TeaserPost[] {
  return posts.slice(0, 3).map((post) => ({
    slug: post.slug,
    title: post.frontmatter.title,
    description: post.frontmatter.description,
    cover: post.frontmatter.ogImage?.startsWith('/blog/')
      ? post.frontmatter.ogImage
      : null,
    publishedAt: post.frontmatter.publishedAt,
    readingTime: post.readingTime,
  }));
}

export async function loader() {
  return { posts: toTeasers(getAllPosts()) };
}

export async function clientLoader() {
  const { getAllPosts: getPosts } = await import('./lib/blog');
  return { posts: toTeasers(getPosts()) };
}

const SLIDES = [
  { id: 'about',       label: 'Home',          bg: 'bg-main-gradient',        anim: '' },
  { id: 'fingerprint', label: 'How It Works',  bg: 'bg-path-gradient',        anim: 'anim-soft' },
  { id: 'statistics',  label: 'Live Stats',    bg: 'bg-dark-gradient',        anim: 'anim-scale' },
  { id: 'use-cases',   label: 'Use Cases',     bg: 'bg-ocean-gradient',       anim: 'anim-rise' },
  { id: 'features',    label: 'Features',      bg: 'bg-features-gradient',    anim: 'anim-deep' },
  { id: 'developer',   label: 'Developer Docs',bg: 'bg-developer-gradient',   anim: 'anim-scale' },
  { id: 'roadmap',     label: 'Roadmap',       bg: 'bg-roadmap-gradient',     anim: 'anim-soft' },
  { id: 'blog',        label: 'Blog',          bg: 'bg-dark-gradient',        anim: 'anim-rise' },
  { id: 'impress',     label: 'Contact',       bg: 'bg-main-gradient',        anim: 'anim-soft' },
];

const DiscordIcon = () => (
  <svg
    className="w-4 h-4"
    xmlns="http://www.w3.org/2000/svg"
    fill="currentColor"
    viewBox="0 0 24 24"
  >
    <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.015.04.033.054a19.9 19.9 0 0 0 5.993 3.03.077.077 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.030zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);

export default function App({
  loaderData,
}: {
  loaderData: { posts: TeaserPost[] };
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const animationsReady = useIsHydrated();
  const containerRef = useRef<HTMLDivElement>(null);

  const slideContents = useMemo(
    () => [
      <About />,
      <HowItWorks />,
      <Statistics />,
      <UseCases />,
      <Features />,
      <DeveloperDocs />,
      <Roadmap />,
      <BlogTeaser posts={loaderData.posts} />,
      <Contact />,
    ],
    [loaderData.posts],
  );

  // Entrance animations + active dot tracking via IntersectionObserver
  useEffect(() => {
    const container = containerRef.current;
    const observers: IntersectionObserver[] = [];
    // Page Down, Space and the arrow keys only scroll the element that has focus
    if (document.activeElement === document.body) {
      container?.focus({ preventScroll: true });
    }

    SLIDES.forEach((slide, index) => {
      const el = document.getElementById(slide.id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) el.classList.add('section-visible');
        },
        // root scoped to the scroll container; 15% visibility triggers the animation
        { threshold: 0.15, root: container },
      );

      // The active dot belongs to the section on the middle line of the screen.
      // Exactly one section crosses it, whatever the scroll direction.
      const middleLineObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSlide(index);
        },
        { rootMargin: '-50% 0px', root: container },
      );

      observer.observe(el);
      middleLineObserver.observe(el);
      observers.push(observer, middleLineObserver);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Hash-based navigation + app URL redirect
  useEffect(() => {
    const handleHashChange = () => {
      if (
        window.location.href.includes('/verify') ||
        window.location.href.includes('/create')
      ) {
        window.location.href = window.location.href.replace(
          /^https?:\/\/[^/]+/,
          'https://app.uverify.io',
        );
      }

      const hash = window.location.hash;
      if (hash) {
        const el = document.querySelector(hash);
        if (el)
          el.scrollIntoView({
            behavior: hash === '#impress' ? 'instant' : 'smooth',
            block: 'start',
          });
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const scrollToSlide = (id: string) => {
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      className={`overflow-y-auto overscroll-contain h-dvh text-white no-scrollbar outline-none motion-safe:scroll-smooth ${animationsReady ? 'animations-ready' : ''}`}
    >
      {/* Fixed top bar */}
      <div className="fixed top-0 left-0 right-0 z-30 flex items-center justify-between px-4 h-16 backdrop-blur-md">
        <div
          className="cursor-pointer flex items-center gap-2.5"
          onClick={() => window.open('https://uverify.io', '_self')}
        >
          <img
            src={Logo}
            alt="UVerify Logo"
            className="w-10 h-10 md:w-12 md:h-12 h-xs:w-8 h-xs:h-8"
          />
          <p className="font-bold text-base md:text-lg text-white uppercase tracking-wide">
            UVerify
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/blog"
            title="Blog"
            className="flex items-center justify-center gap-1.5 h-10 md:w-28 border border-cyan-400/40 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 px-3.5 text-sm font-medium text-white/90 transition-all duration-200"
          >
            <svg
              className="w-4 h-4"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z"
              />
            </svg>
            <span className="hidden md:inline">Blog</span>
          </Link>
          <a
            href="https://discord.gg/Dvqkynn6xc"
            target="_blank"
            rel="noreferrer"
            title="Discord"
            className="flex items-center justify-center gap-1.5 h-10 md:w-28 border border-purple-400/40 rounded-xl bg-purple-500/15 hover:bg-purple-500/30 px-3.5 text-sm font-medium text-white/90 transition-all duration-200"
          >
            <DiscordIcon />
            <span className="hidden md:inline">Discord</span>
          </a>
          <a
            href="https://app.uverify.io"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center h-10 md:w-28 border border-[#FFFFFF40] rounded-xl bg-white/30 hover:bg-white/45 px-3.5 text-sm font-medium text-white transition duration-200"
          >
            Launch App
          </a>
        </div>
      </div>

      {/* Nav dots — desktop only; mobile scrolls naturally */}
      <div className="fixed right-4 top-1/2 -translate-y-1/2 z-20 hidden sm:flex flex-col gap-2 h-xs:hidden">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => scrollToSlide(slide.id)}
            title={slide.label}
            className={`group relative w-2 h-2 rounded-full transition-all duration-300 ${
              activeSlide === index
                ? 'bg-white scale-125'
                : 'bg-white/30 hover:bg-white/60'
            }`}
          >
            <span className="absolute right-5 top-1/2 -translate-y-1/2 whitespace-nowrap text-xs bg-black/60 text-white px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
              {slide.label}
            </span>
          </button>
        ))}
      </div>

      {/* Sections — each fills at least the full viewport, can grow for tall content */}
      {SLIDES.map((slide, index) => (
        <section
          key={slide.id}
          id={slide.id}
          // section-visible: added by IntersectionObserver → plays the entrance transition
          // The first section gets section-visible immediately so there's no flash on load
          // min-h-svh (not dvh): the dynamic viewport unit changes while the
          // mobile URL bar collapses, resizing every section mid-scroll and
          // making the visible content jump. svh stays constant during scroll.
          // py-16 keeps the content clear of the fixed header when a section is
          // taller than the viewport.
          className={`${index === 0 ? 'section-visible' : ''} min-h-svh flex items-center justify-center ${slide.bg} py-16`}
        >
          {/* The entrance animation moves this wrapper and not the section,
              so an anchor jump lands on a box that stays where it is */}
          <div
            className={`section-animate ${slide.anim} w-full flex justify-center`}
          >
            {slideContents[index]}
          </div>
        </section>
      ))}
    </div>
  );
}
