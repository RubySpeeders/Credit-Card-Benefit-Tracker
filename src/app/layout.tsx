import type { Metadata } from 'next';
import Link from 'next/link';
import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton } from '@clerk/nextjs';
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
        <body className="min-h-full flex flex-col bg-gray-100 font-sans">
          <header className="sticky top-0 z-10 flex justify-between items-center gap-2 px-4 py-3 sm:px-6 sm:py-4 bg-white border-b border-gray-200 shadow-sm">
            <Link
              href="/"
              className="text-lg sm:text-2xl font-extrabold text-gray-900 tracking-tight whitespace-nowrap hover:text-blue-600 transition-colors"
            >
              Benefit Tracker
            </Link>

            <Suspense>
              <Show when="signed-out">
                <div className="flex items-center gap-2 sm:gap-3">
                  <SignInButton mode="modal">
                    <button className="text-blue-600 font-medium text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 hover:bg-blue-50 rounded-full transition-colors whitespace-nowrap cursor-pointer">
                      Sign In
                    </button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="bg-blue-600 text-white rounded-full font-medium text-xs sm:text-sm px-3.5 py-1.5 sm:px-5 sm:py-2 cursor-pointer hover:bg-blue-700 transition-colors whitespace-nowrap">
                      Sign Up
                    </button>
                  </SignUpButton>
                </div>
              </Show>

              <Show when="signed-in">
                <div className="flex items-center gap-2.5 sm:gap-4">
                  <Link
                    href="/wallet"
                    className="bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-full font-medium text-xs sm:text-sm px-3 py-1.5 sm:px-4 sm:py-2 transition-colors whitespace-nowrap"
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