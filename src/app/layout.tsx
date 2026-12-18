import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from '@clerk/nextjs';
import { Suspense } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Benefit Tracker',
  description: 'Keep track of your credit card perks',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className="h-full antialiased">
        <body className="flex min-h-full flex-col bg-gray-100 font-sans">
          <header className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-gray-200 bg-white px-4 py-3 shadow-sm sm:px-6 sm:py-4">
            <Link
              href="/"
              className="text-lg font-extrabold tracking-tight whitespace-nowrap text-gray-900 transition-colors hover:text-blue-600 sm:text-2xl"
            >
              Benefit Tracker
            </Link>

            <Suspense>
              <Show when="signed-out">
                <div className="flex items-center gap-2 sm:gap-3">
                  <SignInButton mode="modal">
                    <button className="cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap text-blue-600 transition-colors hover:bg-blue-50 sm:px-4 sm:py-2 sm:text-sm">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="cursor-pointer rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-white transition-colors hover:bg-blue-700 sm:px-5 sm:py-2 sm:text-sm">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              </Show>

              <Show when="signed-in">
                <div className="flex items-center gap-2.5 sm:gap-4">
                  <Link
                    href="/wallet"
                    className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-blue-700 transition-colors hover:bg-blue-100 sm:px-4 sm:py-2 sm:text-sm"
                  >
                    Manage Wallet
                  </Link>
                  <UserButton />
                </div>
              </Show>
            </Suspense>
          </header>

          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
