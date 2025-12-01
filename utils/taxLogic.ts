import { TaxData, TaxResult, TaxBracketInfo, Deductionbreakdown } from '../types';

export const calculateTax = (data: TaxData): TaxResult => {
  let deductions: Deductionbreakdown[] = [];
  
  // --- 1. Expenses ---
  // Standard deduction for salary (Type 40(1)): 50% but not over 100,000
  const expenseDeduction = Math.min(data.income * 0.5, 100000);

  // --- 2. Deductions ---

  // 2.0 Elderly Exemption (190,000)
  if (data.isElderly) {
    deductions.push({ label: 'ยกเว้นภาษีผู้สูงอายุ (65 ปีขึ้นไป)', amount: 190000, category: 'Personal' });
  }

  // 2.1 Personal & Family
  deductions.push({ label: 'ค่าลดหย่อนส่วนตัว', amount: 60000, category: 'Personal' });
  
  if (data.maritalStatus === 'married_no_income') {
    deductions.push({ label: 'คู่สมรส (ไม่มีเงินได้)', amount: 60000, category: 'Personal' });
  }

  // Child Allowance Logic Correction
  // Rule: Before 61 = 30k. After 61: 1st child = 30k, 2nd onwards = 60k.
  // We must count the sequence correctly.
  let childDed = 0;
  const countBefore = data.childrenBefore61;
  const countAfter = data.childrenAfter61;
  
  // Children before 61 always get 30,000
  if (countBefore > 0) {
      childDed += countBefore * 30000;
  }

  // Children after 61
  // We continue the count from 'countBefore'
  let currentChildCount = countBefore;
  let childDedAfter = 0;
  for (let i = 0; i < countAfter; i++) {
    currentChildCount++;
    if (currentChildCount >= 2) {
        // 2nd child onwards gets 60,000
        childDedAfter += 60000;
    } else {
        // 1st child gets 30,000
        childDedAfter += 30000;
    }
  }
  childDed += childDedAfter;
  
  if (childDed > 0) deductions.push({ label: 'บุตร', amount: childDed, category: 'Personal' });

  // Parents
  const parentDed = Math.min(data.parentsCare, 4) * 30000;
  if (parentDed > 0) deductions.push({ label: 'อุปการะบิดามารดา', amount: parentDed, category: 'Personal' });

  // Disabled
  const disableDed = data.disabilityCare * 60000;
  if (disableDed > 0) deductions.push({ label: 'อุปการะคนพิการ', amount: disableDed, category: 'Personal' });

  // Pregnancy (New)
  const pregDed = Math.min(data.pregnancyCost, 60000);
  if (pregDed > 0) deductions.push({ label: 'ค่าฝากครรภ์และคลอดบุตร', amount: pregDed, category: 'Personal' });

  // 2.2 Insurance & Social Security
  // Social Security (Assume standard 9,000 for 2025 unless updated)
  const socialSecurity = Math.min(data.socialSecurity, 9000); 
  if (socialSecurity > 0) deductions.push({ label: 'ประกันสังคม', amount: socialSecurity, category: 'Insurance' });

  // Life Insurance (General + Health must not exceed 100,000)
  const generalLife = Math.min(data.lifeInsurance, 100000);
  const health = Math.min(data.healthInsurance, 25000);
  const actualLifeHealth = Math.min(generalLife + health, 100000);
  if (actualLifeHealth > 0) deductions.push({ label: 'ประกันชีวิต/สุขภาพ', amount: actualLifeHealth, category: 'Insurance' });

  const parentHealth = Math.min(data.parentHealthInsurance, 15000);
  if (parentHealth > 0) deductions.push({ label: 'ประกันสุขภาพบิดามารดา', amount: parentHealth, category: 'Insurance' });

  // 2.3 Retirement & Investment (The 500k Cap Group)
  // RMF (30% of income, max 500k)
  const maxRMF = Math.min(data.income * 0.3, 500000);
  const rmf = Math.min(data.rmf, maxRMF);

  // PVF / Gov Pension (15% max 500k usually)
  const pvf = Math.min(data.pvf, 500000); 

  // Pension Insurance (Max 200k, but not exceeding 15% usually - simplified here to just max 200k for deduction bucket)
  const pensionIns = Math.min(data.pensionInsurance, 200000);
  
  // NSF
  const nsf = Math.min(data.nsf, 30000); // Standard 30k

  // Calculate Retirement Group Cap (500,000)
  // Group: RMF + PVF + PensionIns + NSF + (SSF - N/A for 2568)
  let retirementSum = rmf + pvf + pensionIns + nsf;
  if (retirementSum > 500000) {
    deductions.push({ label: 'กลุ่มเกษียณ (RMF/กบข./ประกันบำนาญ/กอช.) [Max 500k]', amount: 500000, category: 'Investment' });
  } else {
    if (rmf > 0) deductions.push({ label: 'RMF', amount: rmf, category: 'Investment' });
    if (pvf > 0) deductions.push({ label: 'กองทุนสำรองฯ/กบข.', amount: pvf, category: 'Investment' });
    if (pensionIns > 0) deductions.push({ label: 'ประกันชีวิตแบบบำนาญ', amount: pensionIns, category: 'Investment' });
    if (nsf > 0) deductions.push({ label: 'กอช.', amount: nsf, category: 'Investment' });
  }

  // TESGX (New 2568: Max 30% of income, max 300,000 - Separate from 500k cap)
  const maxTesgx = Math.min(data.income * 0.3, 300000);
  const tesgx = Math.min(data.tesgx, maxTesgx);
  if (tesgx > 0) deductions.push({ label: 'ThaiESG (TESGX)', amount: tesgx, category: 'Investment' });

  // 2.4 Asset & Stimulus 2568
  
  // Home Loan Interest (Standard Deduction)
  const homeInterest = Math.min(data.homeLoanInterest, 100000);
  if (homeInterest > 0) deductions.push({ label: 'ดอกเบี้ยเงินกู้ยืมเพื่อที่อยู่อาศัย', amount: homeInterest, category: 'Stimulus' });

  // Easy E-Receipt 2.0
  // General max 30k. Total (General + OTOP) max 50k.
  const receiptGeneral = Math.min(data.easyReceiptGeneral, 30000);
  const remainingLimit = 50000 - receiptGeneral;
  const receiptOtop = Math.min(data.easyReceiptOtop, remainingLimit);
  const totalReceipt = receiptGeneral + receiptOtop;
  if (totalReceipt > 0) deductions.push({ label: 'Easy E-Receipt 2.0', amount: totalReceipt, category: 'Stimulus' });

  // Home Construction: 10k per 1M, max 100k
  const homeDed = Math.min(Math.floor(data.homeConstruction / 1000000) * 10000, 100000);
  if (homeDed > 0) deductions.push({ label: 'ค่าสร้างบ้านใหม่', amount: homeDed, category: 'Stimulus' });

  // CCTV (Special Zone) - Actual cost
  if (data.cctvZone > 0) deductions.push({ label: 'CCTV (เขตพัฒนาพิเศษ)', amount: data.cctvZone, category: 'Stimulus' });

  // Art Purchase (Max 100k)
  const artDed = Math.min(data.artPurchase, 100000);
  if (artDed > 0) deductions.push({ label: 'ซื้องานศิลปะ', amount: artDed, category: 'Stimulus' });

  // Social Enterprise (Max 100k)
  const socialDed = Math.min(data.socialEnterprise, 100000);
  if (socialDed > 0) deductions.push({ label: 'วิสาหกิจเพื่อสังคม', amount: socialDed, category: 'Stimulus' });

  // Travel 2568 (Tiew Dee Mee Kuen)
  let dMain = Math.min(data.travelMainCity, 20000); // Usually capped around here in previous measures or follows total cap
  let dSecond = data.travelSecondCity * 1.5;
  // According to 2568 rules: Main max 20k? Actually max combined is 30k.
  // Rule detail: Total not over 30,000.
  // Main City: Actual paid.
  // Second City: Actual paid.
  // Tax deduction:
  // (Main + Second) not over 30,000? Or Main is 1x, Second is 1.5x?
  // Prompt says: Main 1x (Max 20k), Second 1.5x (Max 30k). Total combined?
  // Let's implement generous interpretation within 30k total cap.
  // Actually usually it's "Max deductible amount" is 30k.
  // Let's stick to: Amount Used = Min( (Main) + (Second*1.5), 30000 )
  
  let totalTravelCalc = data.travelMainCity + (data.travelSecondCity * 1.5);
  // Specific sub-limits from prompt: Main max 20k.
  // So:
  let dedMain = Math.min(data.travelMainCity, 20000);
  let dedSecond = data.travelSecondCity * 1.5;
  let totalTravelDed = Math.min(dedMain + dedSecond, 30000);
  
  if (totalTravelDed > 0) deductions.push({ label: 'เที่ยวดีมีคืน 2568', amount: totalTravelDed, category: 'Stimulus' });

  // Solar Rooftop (Pending)
  if (data.isSolarLawPassed && data.solarRooftop > 0) {
      const solarDed = Math.min(data.solarRooftop, 200000);
      deductions.push({ label: 'Solar Rooftop (ร่างกฎหมาย)', amount: solarDed, category: 'Stimulus' });
  }

  // --- 3. Net Income Before Donations ---
  const totalDeductionsInitial = deductions.reduce((sum, item) => sum + item.amount, 0);
  const incomeBeforeDonation = Math.max(0, data.income - expenseDeduction - totalDeductionsInitial);

  // --- 4. Donations ---
  // Education/Sport/Hospital: 2x, Max 10% of remaining
  const maxDoubleDonation = incomeBeforeDonation * 0.10;
  const actualEduDonationSpend = data.donationEducationSport;
  const actualEduDonationDed = Math.min(actualEduDonationSpend * 2, maxDoubleDonation);
  if (actualEduDonationDed > 0) deductions.push({ label: 'บริจาค 2 เท่า (การศึกษา/กีฬา/รพ.)', amount: actualEduDonationDed, category: 'Donation' });

  const remainingForGeneral = incomeBeforeDonation - actualEduDonationDed;
  const maxGeneralDonation = remainingForGeneral * 0.10;
  
  // Political Party (Max 10,000)
  const politicalDed = Math.min(data.donationPolitical, 10000);
  if (politicalDed > 0) deductions.push({ label: 'บริจาคพรรคการเมือง', amount: politicalDed, category: 'Donation' });

  const generalDonationDed = Math.min(data.donationGeneral, maxGeneralDonation);
  if (generalDonationDed > 0) deductions.push({ label: 'บริจาคทั่วไป', amount: generalDonationDed, category: 'Donation' });

  // --- Final Net Income ---
  const totalDeductionsFinal = totalDeductionsInitial + actualEduDonationDed + politicalDed + generalDonationDed;
  const netIncome = Math.max(0, data.income - expenseDeduction - totalDeductionsFinal);

  // --- Tax Calculation (Step-ladder) ---
  const brackets = [
    { limit: 150000, rate: 0 },
    { limit: 300000, rate: 0.05 },
    { limit: 500000, rate: 0.10 },
    { limit: 750000, rate: 0.15 },
    { limit: 1000000, rate: 0.20 },
    { limit: 2000000, rate: 0.25 },
    { limit: 5000000, rate: 0.30 },
    { limit: Infinity, rate: 0.35 },
  ];

  let taxPayable = 0;
  let previousLimit = 0;
  const taxBrackets: TaxBracketInfo[] = [];

  for (let i = 0; i < brackets.length; i++) {
    const b = brackets[i];
    
    let amountInBracket = 0;
    if (netIncome > previousLimit) {
        amountInBracket = Math.min(netIncome, b.limit) - previousLimit;
    }
    
    const taxInBracket = amountInBracket * b.rate;
    taxPayable += taxInBracket;

    if (amountInBracket > 0) {
        taxBrackets.push({
            rate: b.rate,
            rangeStart: previousLimit + 1,
            rangeEnd: b.limit === Infinity ? 0 : b.limit,
            taxAmount: taxInBracket,
            incomeInBracket: amountInBracket
        });
    }

    previousLimit = b.limit;
    if (netIncome <= previousLimit && b.limit !== Infinity) break;
  }

  const finalTax = taxPayable - data.withholdingTax;

  return {
    totalIncome: data.income,
    totalExpenses: expenseDeduction,
    totalDeductions: totalDeductionsFinal,
    netIncome,
    taxPayable,
    taxWithheld: data.withholdingTax,
    finalTax,
    taxBrackets,
    deductionDetails: deductions
  };
};