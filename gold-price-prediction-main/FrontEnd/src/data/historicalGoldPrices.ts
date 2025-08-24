// Historical gold prices in INR per 10 grams from 1975 to 2025
export const historicalGoldPrices = [
   { year: 1975, price: 540.00 }, 
   { year: 1976, price: 432.00 }, 
   { year: 1977, price: 486.00 }, 
   { year: 1978, price: 685.00 }, 
   { year: 1979, price: 937.00 }, 
   { year: 1980, price: 1330.00 }, 
   { year: 1981, price: 1670.00 }, 
   { year: 1982, price: 1645.00 }, 
   { year: 1983, price: 1800.00 }, 
   { year: 1984, price: 1970.00 }, 
   { year: 1985, price: 2130.00 }, 
   { year: 1986, price: 2140.00 }, 
   { year: 1987, price: 2570.00 }, 
   { year: 1988, price: 3130.00 }, 
   { year: 1989, price: 3140.00 }, 
   { year: 1990, price: 3200.00 }, 
   { year: 1991, price: 3466.00 }, 
   { year: 1992, price: 4334.00 }, 
   { year: 1993, price: 4140.00 }, 
   { year: 1994, price: 4598.00 }, 
   { year: 1995, price: 4680.00 }, 
   { year: 1996, price: 5160.00 }, 
   { year: 1997, price: 4725.00 }, 
   { year: 1998, price: 4045.00 }, 
   { year: 1999, price: 4234.00 }, 
   { year: 2000, price: 4400.00 }, 
   { year: 2001, price: 4300.00 }, 
   { year: 2002, price: 4990.00 }, 
   { year: 2003, price: 5600.00 }, 
   { year: 2004, price: 5850.00 }, 
   { year: 2005, price: 7000.00 }, 
   { year: 2006, price: 8400.00 }, 
   { year: 2007, price: 10800.00 }, 
   { year: 2008, price: 12500.00 }, 
   { year: 2009, price: 14500.00 }, 
   { year: 2010, price: 18500.00 }, 
   { year: 2011, price: 26400.00 }, 
   { year: 2012, price: 31050.00 }, 
   { year: 2013, price: 29600.00 }, 
   { year: 2014, price: 28006.50 }, 
   { year: 2015, price: 26343.50 }, 
   { year: 2016, price: 28623.50 }, 
   { year: 2017, price: 29667.50 }, 
   { year: 2018, price: 31438.00 }, 
   { year: 2019, price: 35220.00 }, 
   { year: 2020, price: 48651.00 }, 
   { year: 2021, price: 48720.00 }, 
   { year: 2022, price: 52670.00 }, 
   { year: 2023, price: 63820.00 }, 
   { year: 2024, price: 77560.00 }, 
   { year: 2025, price: 85200.00 },
   { year: 2025, price: 92646.00 },
   { year: 2025, price: 98452.00 }
];

// DEPRECATED - These functions are no longer used
// The application now uses data directly from data.json

// This file is kept for reference only and should not be used
// All data should come from data.json in the public folder

// Get the most recent price - DEPRECATED
export const getCurrentGoldPrice = (): number => {
  console.warn('getCurrentGoldPrice is deprecated. Use data from data.json instead.');
  return 0; // Return 0 to force using data.json
};

// Get historical prices - DEPRECATED
export const getHistoricalPrices = () => {
  console.warn('getHistoricalPrices is deprecated. Use data from data.json instead.');
  return {}; // Return empty object to force using data.json
};

// Get prediction prices - DEPRECATED
export const getPredictionPrices = () => {
  console.warn('getPredictionPrices is deprecated. Use data from data.json instead.');
  return {}; // Return empty object to force using data.json
};

// Get monthly historical prices for chart display
export const getMonthlyHistoricalPrices = () => {
  const currentYear = new Date().getFullYear();
  const recentYears = 5; // Show last 5 years of data
  
  // Filter to get only the last few years of data
  const recentPrices = historicalGoldPrices
    .filter(item => item.year >= currentYear - recentYears)
    .sort((a, b) => a.year - b.year);
  
  // Generate monthly data points for each year
  const monthlyData = [];
  
  for (const yearData of recentPrices) {
    const basePrice = yearData.price;
    
    // Create data points for each month with slight variations
    for (let month = 0; month < 12; month++) {
      // Skip future months in the current year
      if (yearData.year === currentYear && month > new Date().getMonth()) {
        continue;
      }
      
      // Create realistic price fluctuations within each year
      // More volatility in recent months for realism
      const volatility = yearData.year === currentYear ? 0.03 : 0.02;
      const randomFactor = 1 + (Math.random() * volatility - volatility / 2);
      
      // Ensure prices generally trend upward over time with some fluctuations
      const monthFactor = 1 + (month / 24); // Slight upward trend within year
      const calculatedPrice = basePrice * monthFactor * randomFactor;
      
      monthlyData.push({
        date: new Date(yearData.year, month, 15).toISOString(), // Middle of month
        price: Math.round(calculatedPrice)
      });
    }
  }
  
  // Sort by date
  return monthlyData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};