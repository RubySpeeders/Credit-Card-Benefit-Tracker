import React from 'react';
import { SignInButton, SignUpButton } from '@clerk/nextjs';
import cardsData from '../data/cards.json';

type SupportedCard = {
  id: string;
  name: string;
  issuer: string;
  annual_fee: number;
};

const supportedCards: SupportedCard[] = cardsData;

export default function LandingPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-4 sm:space-y-12 sm:px-2 sm:py-6">
      {/* Hero + Static Sample Card Mockup */}
      <section className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Column: Hero Copy & Clerk CTAs */}
        <div className="lg:col-span-7">
          <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            Credit Card Perk &amp; Fee Tracker
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            Make sure every annual fee pays for itself.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg">
            Track monthly, quarterly, and card-anniversary credits in one mobile-friendly
            wallet—with automatic resets so you don&apos;t leave statement credits or
            passes unused.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SignUpButton mode="modal">
              <button
                type="button"
                className="w-full cursor-pointer rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:w-auto sm:text-base"
              >
                Get Started Free
              </button>
            </SignUpButton>

            <SignInButton mode="modal">
              <button
                type="button"
                className="w-full cursor-pointer rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 sm:w-auto sm:text-base"
              >
                Sign In
              </button>
            </SignInButton>
          </div>
        </div>

        {/* Right Column: Non-Interactive Sample Card Mockup */}
        <div className="lg:col-span-5">
          <div className="mx-auto w-full max-w-md select-none">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold tracking-wider text-gray-400 uppercase">
                Sample Wallet Preview
              </span>
              <span className="text-xs text-gray-400">Example view</span>
            </div>

            <div
              aria-hidden="true"
              className="rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-md sm:p-5"
            >
              {/* Sample Card Header */}
              <div className="mb-4 border-b border-gray-200 pb-3.5">
                <p className="text-xs font-bold tracking-wider text-gray-500 uppercase">
                  Chase
                </p>
                <p className="mt-1 text-lg leading-tight font-bold text-gray-900">
                  Chase Sapphire Reserve
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-gray-600">
                    Annual Fee: $795
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700">
                    Saved $865 this year
                  </span>
                </div>
              </div>

              {/* Static Sample Benefit Rows */}
              <div className="space-y-3.5">
                <div>
                  <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wider text-gray-500 uppercase">
                    Monthly
                  </p>
                  <div className="space-y-2">
                    {/* Checked single-use row */}
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 shadow-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-400">
                          $15
                        </span>
                        <span className="truncate text-sm font-medium text-gray-400 line-through">
                          DoorDash Promo
                        </span>
                      </div>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-green-500 bg-green-500 text-white">
                        <svg
                          className="h-3.5 w-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2.5"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </span>
                    </div>

                    {/* Multi-use progress pill row */}
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 shadow-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                          $20
                        </span>
                        <span className="truncate text-sm font-medium text-gray-900">
                          DoorDash Non-Restaurant
                        </span>
                      </div>
                      <span className="shrink-0 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                        1 / 2
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wider text-gray-500 uppercase">
                    Semi-Annually
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 shadow-sm">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
                        $150
                      </span>
                      <span className="truncate text-sm font-medium text-gray-900">
                        StubHub Credit
                      </span>
                    </div>
                    <span className="h-6 w-6 shrink-0 rounded-full border-2 border-gray-300" />
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 px-1 text-[11px] font-bold tracking-wider text-gray-500 uppercase">
                    Card Anniversary
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 shadow-sm">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-400">
                        $300
                      </span>
                      <span className="truncate text-sm font-medium text-gray-400 line-through">
                        Annual Travel Credit
                      </span>
                    </div>
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-green-500 bg-green-500 text-white">
                      <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2.5"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Point Value Strip */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-gray-900">Automatic Period Resets</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
            Monthly, quarterly, semi-annual, annual, Medallion Year, and card-anniversary
            perks reset on schedule without wiping past usage.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-gray-900">
            Multi-Use &amp; Split Perks
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
            Cross off multi-part benefits—like monthly DoorDash promos, hotel stay
            credits, and lounge guest passes—one redemption at a time.
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-gray-900">Built for Your Phone</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
            Swipe cleanly between cards right when you pay at a restaurant, book travel,
            or place a delivery order.
          </p>
        </div>
      </section>

      {/* Supported Cards Badge Grid */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Supported Cards</h2>
            <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
              Sign up to build your personal wallet from our preloaded card library.
            </p>
          </div>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
            {supportedCards.length} cards included
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {supportedCards.map((card) => (
            <div
              key={card.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-gray-50/70 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                  {card.issuer}
                </p>
                <p className="truncate text-sm font-medium text-gray-900">{card.name}</p>
              </div>
              <span className="shrink-0 text-xs font-medium text-gray-500">
                ${card.annual_fee}/yr
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
