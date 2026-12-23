interface SavingsBannerProps {
  totalSaved: number;
  totalAnnualFees: number;
  currentYear: number;
}

export default function SavingsBanner({
  totalSaved,
  totalAnnualFees,
  currentYear,
}: SavingsBannerProps) {
  const hasFees = totalAnnualFees > 0;
  const isAhead = hasFees && totalSaved >= totalAnnualFees;
  const netDifference = totalSaved - totalAnnualFees;
  const remainingToBreakEven = Math.max(0, totalAnnualFees - totalSaved);
  const rawPercent = hasFees ? Math.round((totalSaved / totalAnnualFees) * 100) : 0;
  const barWidthPercent = hasFees
    ? totalSaved === 0
      ? 0
      : Math.min(100, Math.max(3, rawPercent))
    : 0;

  return (
    <div
      className={`rounded-xl border px-4 py-3 shadow-sm transition-colors sm:px-5 sm:py-3.5 ${
        isAhead ? 'border-green-200 bg-green-50/70' : 'border-gray-200 bg-white'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-gray-900 sm:text-base">
          You&apos;ve saved{' '}
          <span className={isAhead ? 'text-green-700' : 'text-blue-600'}>
            ${totalSaved.toLocaleString('en-US')}
          </span>{' '}
          in {currentYear}
        </p>

        {hasFees ? (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isAhead
                ? 'border border-green-200 bg-white text-green-700'
                : 'bg-blue-50 text-blue-700'
            }`}
          >
            {isAhead && (
              <svg
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="3"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            )}
            {isAhead
              ? netDifference > 0
                ? `+$${netDifference.toLocaleString('en-US')} ahead of fees`
                : 'Annual fees covered!'
              : `${rawPercent}% of fees recouped`}
          </span>
        ) : (
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
            $0 in annual fees
          </span>
        )}
      </div>

      {hasFees && (
        <>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200/80">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isAhead ? 'bg-green-500' : 'bg-blue-600'
              }`}
              style={{ width: `${barWidthPercent}%` }}
            />
          </div>

          <p className="mt-1.5 text-xs text-gray-500">
            {isAhead
              ? `Covered all $${totalAnnualFees.toLocaleString('en-US')} in annual fees across your wallet.`
              : `$${remainingToBreakEven.toLocaleString('en-US')} left to break even on $${totalAnnualFees.toLocaleString('en-US')} in annual fees.`}
          </p>
        </>
      )}
    </div>
  );
}
