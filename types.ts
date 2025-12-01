export interface TaxData {
  // Income
  income: number;
  withholdingTax: number;

  // 1. Personal & Family
  isElderly: boolean; // Age 65+ exemption (190,000)
  maritalStatus: 'single' | 'married_income' | 'married_no_income';
  childrenBefore61: number;
  childrenAfter61: number;
  parentsCare: number; // Number of parents (max 4: self 2 + spouse 2)
  disabilityCare: number; // Number of disabled persons
  pregnancyCost: number; // Prenatal & Childbirth expenses (Max 60k)

  // 2. Social Security & Insurance
  socialSecurity: number;
  lifeInsurance: number;
  healthInsurance: number;
  parentHealthInsurance: number;
  pensionInsurance: number; // Part of retirement set

  // 3. Savings & Investment
  pvf: number; // Provident Fund / Gov Pension
  rmf: number;
  nsf: number; // National Savings Fund
  tesgx: number; // Thai ESG 2025

  // 4. Asset & Stimulus 2568
  homeLoanInterest: number; // Standard deduction (Max 100k)
  easyReceiptGeneral: number; // Max 30k
  easyReceiptOtop: number; // Top up to 50k
  homeConstruction: number; // Cost of construction
  cctvZone: number; // Actual cost
  artPurchase: number; // Max 100k
  socialEnterprise: number; // Max 100k
  travelMainCity: number; // 1x
  travelSecondCity: number; // 1.5x
  solarRooftop: number; // Cost (Pending law)
  isSolarLawPassed: boolean; // Toggle for simulation

  // 5. Donations
  donationGeneral: number;
  donationEducationSport: number; // 2x deduction
  donationPolitical: number;
}

export interface TaxResult {
  totalIncome: number;
  totalExpenses: number;
  totalDeductions: number;
  netIncome: number;
  taxPayable: number;
  taxWithheld: number;
  finalTax: number; // Positive = Pay more, Negative = Refund
  taxBrackets: TaxBracketInfo[];
  deductionDetails: Deductionbreakdown[];
}

export interface TaxBracketInfo {
  rate: number;
  rangeStart: number;
  rangeEnd: number;
  taxAmount: number;
  incomeInBracket: number;
}

export interface Deductionbreakdown {
  label: string;
  amount: number;
  category: string;
}