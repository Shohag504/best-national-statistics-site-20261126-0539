// StatAtlas data — national statistics for 12 countries.
// Sources: World Bank World Development Indicators (WDI), reference years
// shown per indicator; UN World Population Prospects 2024 for population and
// median age; ILO modelled estimates for unemployment. Values are rounded.
// GDP is nominal, current US$. GDP per capita is derived from GDP/population.
// CO2 is per-capita emissions, latest complete year (2022). Literacy is the
// adult (15+) rate, latest available year.
export const META = {
  name: "StatAtlas",
  tagline: "National statistics, explored.",
  updated: "26 November 2026",
  sources: [
    "World Bank, World Development Indicators (GDP, GDP per capita, life expectancy, internet users, CO2 emissions)",
    "United Nations, World Population Prospects 2024 (population, median age)",
    "ILO modelled estimates (unemployment rate)",
    "UNESCO Institute for Statistics (adult literacy rate)",
  ],
  note: "All figures are rounded. Years differ by indicator because each source publishes on its own schedule; the reference year is shown next to every value.",
};

export const INDICATORS = [
  { key: "population", label: "Population", unit: "million", year: 2024, decimals: 1, higherBetter: null, about: "Total resident population, mid-year estimate." },
  { key: "gdp", label: "GDP", unit: "US$ billion", year: 2024, decimals: 0, higherBetter: null, about: "Gross domestic product at market prices, current US dollars." },
  { key: "gdpPerCapita", label: "GDP per capita", unit: "US$", year: 2024, decimals: 0, higherBetter: "high", about: "GDP divided by mid-year population, current US dollars." },
  { key: "lifeExpectancy", label: "Life expectancy", unit: "years", year: 2023, decimals: 1, higherBetter: "high", about: "Life expectancy at birth, total population." },
  { key: "medianAge", label: "Median age", unit: "years", year: 2024, decimals: 1, higherBetter: null, about: "Age that divides the population into two equal halves." },
  { key: "unemployment", label: "Unemployment rate", unit: "%", year: 2024, decimals: 1, higherBetter: "low", about: "Share of the labour force without work but available and seeking work." },
  { key: "internetUsers", label: "Internet users", unit: "% of population", year: 2023, decimals: 1, higherBetter: "high", about: "Individuals using the internet, as a share of the population." },
  { key: "co2PerCapita", label: "CO2 per capita", unit: "tonnes", year: 2022, decimals: 1, higherBetter: "low", about: "Carbon dioxide emissions from fossil-fuel burning and industry, per person." },
  { key: "literacy", label: "Adult literacy", unit: "%", year: 2023, decimals: 1, higherBetter: "high", about: "Adults aged 15 and over who can read and write." },
  { key: "gdpGrowth", label: "GDP growth", unit: "% per year", year: 2024, decimals: 1, higherBetter: "high", about: "Annual percentage growth of GDP at constant prices." },
];

// gdpTrend: nominal GDP in US$ billion, 2020-2024 (World Bank WDI).
export const COUNTRIES = [
  { code: "USA", name: "United States", region: "North America", capital: "Washington, D.C.", currency: "US dollar (USD)", population: 340.1, gdp: 29180, lifeExpectancy: 78.4, medianAge: 38.5, unemployment: 4.0, internetUsers: 92.0, co2PerCapita: 14.0, literacy: 99.0, gdpGrowth: 2.8, gdpTrend: [21320, 23320, 25440, 27720, 29180], blurb: "The world's largest economy and third most populous country. Services dominate output; technology, finance and energy are its largest industries." },
  { code: "CHN", name: "China", region: "East Asia", capital: "Beijing", currency: "Renminbi (CNY)", population: 1409.0, gdp: 18740, lifeExpectancy: 78.6, medianAge: 40.2, unemployment: 5.1, internetUsers: 77.5, co2PerCapita: 8.0, literacy: 97.0, gdpGrowth: 5.0, gdpTrend: [14690, 17820, 17960, 17790, 18740], blurb: "The world's second largest economy and largest manufacturer. Population peaked in 2022 and has begun a slow decline." },
  { code: "IND", name: "India", region: "South Asia", capital: "New Delhi", currency: "Indian rupee (INR)", population: 1450.9, gdp: 3910, lifeExpectancy: 67.7, medianAge: 29.5, unemployment: 4.9, internetUsers: 54.0, co2PerCapita: 2.0, literacy: 77.7, gdpGrowth: 6.5, gdpTrend: [2670, 3170, 3420, 3570, 3910], blurb: "The world's most populous country and its fastest-growing large economy, with a young population and a large services sector." },
  { code: "JPN", name: "Japan", region: "East Asia", capital: "Tokyo", currency: "Yen (JPY)", population: 124.0, gdp: 4030, lifeExpectancy: 84.0, medianAge: 49.9, unemployment: 2.5, internetUsers: 93.0, co2PerCapita: 8.7, literacy: 99.0, gdpGrowth: -0.2, gdpTrend: [5060, 5030, 4260, 4200, 4030], blurb: "The world's oldest large population and longest life expectancy. A high-income economy built on manufacturing, robotics and exports." },
  { code: "DEU", name: "Germany", region: "Europe", capital: "Berlin", currency: "Euro (EUR)", population: 83.5, gdp: 4660, lifeExpectancy: 80.7, medianAge: 46.1, unemployment: 3.4, internetUsers: 93.0, co2PerCapita: 7.7, literacy: 99.0, gdpGrowth: -0.5, gdpTrend: [3890, 4280, 4080, 4530, 4660], blurb: "Europe's largest economy, led by cars, machinery and chemicals. Its economy contracted slightly in 2024." },
  { code: "GBR", name: "United Kingdom", region: "Europe", capital: "London", currency: "Pound sterling (GBP)", population: 69.2, gdp: 3650, lifeExpectancy: 77.7, medianAge: 40.6, unemployment: 4.3, internetUsers: 97.4, co2PerCapita: 4.9, literacy: 99.0, gdpGrowth: 1.1, gdpTrend: [2710, 3140, 3080, 3340, 3650], blurb: "A services-led economy with the world's largest financial centre in London and the highest internet use in this set." },
  { code: "FRA", name: "France", region: "Europe", capital: "Paris", currency: "Euro (EUR)", population: 68.4, gdp: 3160, lifeExpectancy: 82.6, medianAge: 42.5, unemployment: 7.4, internetUsers: 94.8, co2PerCapita: 4.1, literacy: 99.0, gdpGrowth: 1.1, gdpTrend: [2640, 2960, 2780, 3040, 3160], blurb: "Western Europe's second largest economy, with the highest life expectancy in this set after Japan and the highest unemployment." },
  { code: "BRA", name: "Brazil", region: "South America", capital: "Brasilia", currency: "Real (BRL)", population: 212.6, gdp: 2170, lifeExpectancy: 75.9, medianAge: 34.1, unemployment: 6.9, internetUsers: 84.0, co2PerCapita: 2.2, literacy: 94.0, gdpGrowth: 3.4, gdpTrend: [1450, 1650, 1920, 2170, 2170], blurb: "South America's largest country and economy, a major exporter of food, iron ore and oil, and home to most of the Amazon rainforest." },
  { code: "CAN", name: "Canada", region: "North America", capital: "Ottawa", currency: "Canadian dollar (CAD)", population: 39.7, gdp: 2240, lifeExpectancy: 81.7, medianAge: 41.4, unemployment: 6.4, internetUsers: 94.0, co2PerCapita: 14.9, literacy: 99.0, gdpGrowth: 1.6, gdpTrend: [1650, 2000, 2140, 2140, 2240], blurb: "The world's second largest country by land, rich in energy, timber and minerals, with high per-capita emissions from a cold climate and long distances." },
  { code: "AUS", name: "Australia", region: "Oceania", capital: "Canberra", currency: "Australian dollar (AUD)", population: 26.7, gdp: 1800, lifeExpectancy: 83.2, medianAge: 37.9, unemployment: 4.0, internetUsers: 94.5, co2PerCapita: 15.1, literacy: 99.0, gdpGrowth: 1.1, gdpTrend: [1330, 1560, 1690, 1730, 1800], blurb: "The smallest country in this set by population, with the highest CO2 per capita here, driven by coal exports and energy-intensive mining." },
  { code: "BGD", name: "Bangladesh", region: "South Asia", capital: "Dhaka", currency: "Taka (BDT)", population: 173.6, gdp: 437, lifeExpectancy: 72.3, medianAge: 27.6, unemployment: 4.2, internetUsers: 45.0, co2PerCapita: 0.6, literacy: 75.9, gdpGrowth: 4.2, gdpTrend: [370, 420, 460, 440, 437], blurb: "The world's eighth most populous country and a garment-export powerhouse, with one of the youngest populations in this set." },
  { code: "NGA", name: "Nigeria", region: "Africa", capital: "Abuja", currency: "Naira (NGN)", population: 232.7, gdp: 187, lifeExpectancy: 52.6, medianAge: 17.9, unemployment: 4.3, internetUsers: 45.5, co2PerCapita: 0.6, literacy: 62.0, gdpGrowth: 3.4, gdpTrend: [430, 440, 470, 360, 187], blurb: "Africa's most populous country and its youngest population here — median age under 18. Nominal GDP fell sharply in 2024 after the naira's devaluation." },
];

export function gdpPerCapita(c) {
  return (c.gdp * 1e9) / (c.population * 1e6);
}

export function valueOf(c, key) {
  if (key === "gdpPerCapita") return gdpPerCapita(c);
  return c[key];
}

export function byCode(code) {
  return COUNTRIES.find((c) => c.code === code);
}
