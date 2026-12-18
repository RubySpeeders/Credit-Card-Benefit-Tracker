export function getPeriodStart(
  resetInterval: string,
  openDate: Date,
  now: Date = new Date()
): Date {
  const year = now.getUTCFullYear();
  const month = now.getUTCMonth(); // 0 = Jan, 11 = Dec

  switch (resetInterval) {
    case 'monthly':
      // 1st of the current month
      return new Date(Date.UTC(year, month, 1));

    case 'quarterly': {
      // 1st of Jan (0), Apr (3), Jul (6), or Oct (9)
      const quarterStartMonth = Math.floor(month / 3) * 3;
      return new Date(Date.UTC(year, quarterStartMonth, 1));
    }

    case 'semi-annually': {
      // Jan 1 (0) for Jan–Jun, Jul 1 (6) for Jul–Dec
      const halfStartMonth = month < 6 ? 0 : 6;
      return new Date(Date.UTC(year, halfStartMonth, 1));
    }

    case 'annually':
      // Jan 1 of the current year
      return new Date(Date.UTC(year, 0, 1));

    case 'medallion-year': {
      // Delta Medallion Year runs Feb 1 (month 1) through Jan 31
      const startYear = month >= 1 ? year : year - 1;
      return new Date(Date.UTC(startYear, 1, 1));
    }

    case 'anniversary': {
      // 1st of the card's anniversary month (most recent occurrence)
      const openMonth = openDate.getUTCMonth();
      const anniversaryYear = month >= openMonth ? year : year - 1;
      return new Date(Date.UTC(anniversaryYear, openMonth, 1));
    }

    case 'every-4-years': {
      // Rolling 4-year window back from today
      const fourYearsAgo = new Date(now);
      fourYearsAgo.setUTCFullYear(year - 4);
      return fourYearsAgo;
    }

    default:
      // Fallback to calendar year for any unrecognized interval
      return new Date(Date.UTC(year, 0, 1));
  }
}
