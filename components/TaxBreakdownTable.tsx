import React from 'react';
import { TaxResult } from '../types';

export const TaxBreakdownTable: React.FC<{ result: TaxResult }> = ({ result }) => {
  // Official Thai Tax Brackets 2568
  const allBrackets = [
    { start: 0, end: 150000, rate: 0, label: '0 - 150,000' },
    { start: 150001, end: 300000, rate: 0.05, label: '150,001 - 300,000' },
    { start: 300001, end: 500000, rate: 0.10, label: '300,001 - 500,000' },
    { start: 500001, end: 750000, rate: 0.15, label: '500,001 - 750,000' },
    { start: 750001, end: 1000000, rate: 0.20, label: '750,001 - 1,000,000' },
    { start: 1000001, end: 2000000, rate: 0.25, label: '1,000,001 - 2,000,000' },
    { start: 2000001, end: 5000000, rate: 0.30, label: '2,000,001 - 5,000,000' },
    { start: 5000001, end: Infinity, rate: 0.35, label: '5,000,001 ขึ้นไป' },
  ];

  return (
    <div className="overflow-hidden border border-gray-200 rounded-lg shadow-sm bg-white print:border-gray-300 print:shadow-none">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-100 border-b border-gray-200 print:bg-gray-200">
          <tr>
            <th className="py-3 px-4 text-left font-bold text-gray-700">รายการคำนวณ (Items)</th>
            <th className="py-3 px-4 text-right font-bold text-gray-700">จำนวนเงิน (บาท)</th>
            <th className="py-3 px-4 text-right font-bold text-gray-700">ภาษี (บาท)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {/* Summary Section */}
          <tr className="bg-gray-50/50">
            <td className="py-2 px-4 text-gray-800 font-medium">1. เงินได้พึงประเมิน (Total Income)</td>
            <td className="py-2 px-4 text-right font-semibold text-gray-900">{result.totalIncome.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-gray-300">-</td>
          </tr>
          <tr>
            <td className="py-2 px-4 text-gray-500 pl-6">- หัก ค่าใช้จ่าย (Expenses)</td>
            <td className="py-2 px-4 text-right text-red-500">-{result.totalExpenses.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-gray-300">-</td>
          </tr>
          <tr>
            <td className="py-2 px-4 text-gray-500 pl-6">- หัก ค่าลดหย่อนรวม (Deductions)</td>
            <td className="py-2 px-4 text-right text-red-500">-{result.totalDeductions.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-gray-300">-</td>
          </tr>
          <tr className="bg-indigo-50/30 print:bg-gray-50">
            <td className="py-3 px-4 text-indigo-900 font-bold">2. เงินได้สุทธิ (Net Income)</td>
            <td className="py-3 px-4 text-right text-indigo-900 font-bold border-t border-indigo-100">{result.netIncome.toLocaleString()}</td>
            <td className="py-3 px-4 text-right text-gray-300 font-bold">-</td>
          </tr>
          
          {/* Step Ladder Calculation Section */}
          <tr className="bg-gray-100/50 print:bg-gray-100">
            <td colSpan={3} className="py-2 px-4 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
              แสดงการคำนวณภาษีตามขั้นบันได (Tax Bracket Breakdown)
            </td>
          </tr>

          {allBrackets.map((bracket, index) => {
            const netIncome = result.netIncome;
            let incomeInThisBracket = 0;
            
            if (netIncome > bracket.start - 1) {
              const upperLimit = bracket.end;
              const lowerLimit = bracket.start === 0 ? 0 : bracket.start - 1;
              incomeInThisBracket = Math.min(netIncome, upperLimit) - lowerLimit;
            }

            const taxInThisBracket = incomeInThisBracket * bracket.rate;
            const isReached = netIncome >= bracket.start;
            const isCurrentBracket = netIncome >= bracket.start && (netIncome <= bracket.end || bracket.end === Infinity);
            const isUnreached = netIncome < bracket.start;

            return (
              <tr 
                key={index} 
                className={`transition-colors ${isCurrentBracket ? 'bg-indigo-50/80 ring-1 ring-inset ring-indigo-200' : ''} ${isUnreached ? 'opacity-40 grayscale' : ''}`}
              >
                <td className="py-2 px-4">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isCurrentBracket ? 'bg-indigo-600 animate-pulse' : isReached ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                    <div className="flex flex-col">
                      <span className={`text-xs ${isCurrentBracket ? 'font-bold text-indigo-900' : 'text-gray-700'}`}>
                        ขั้นที่ {index + 1}: {bracket.label}
                      </span>
                      <span className="text-[10px] text-gray-500">
                        อัตราภาษี {bracket.rate * 100}%
                      </span>
                    </div>
                  </div>
                </td>
                <td className="py-2 px-4 text-right">
                  <div className="flex flex-col">
                    <span className={`text-xs ${isCurrentBracket ? 'font-bold' : ''}`}>
                      {incomeInThisBracket.toLocaleString()}
                    </span>
                    <span className="text-[9px] text-gray-400">เงินได้ส่วนที่ตกในขั้น</span>
                  </div>
                </td>
                <td className="py-2 px-4 text-right font-medium text-gray-900">
                  {taxInThisBracket.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </td>
              </tr>
            );
          })}

          {/* Final Tax Summary */}
          <tr className="bg-gray-900 text-white font-bold border-t-2 border-gray-800 print:bg-gray-200 print:text-black">
             <td className="py-3 px-4">3. รวมภาษีที่คำนวณได้ (Total Tax Payable)</td>
             <td className="py-3 px-4 text-right"></td>
             <td className="py-3 px-4 text-right text-lg">{result.taxPayable.toLocaleString()}</td>
          </tr>
           <tr className="bg-gray-50">
            <td className="py-2 px-4 text-gray-600">4. หัก ภาษีที่จ่ายล่วงหน้าแล้ว (WHT)</td>
            <td className="py-2 px-4 text-right text-red-500 font-medium">-{result.taxWithheld.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-red-500">-{result.taxWithheld.toLocaleString()}</td>
          </tr>
           <tr className={`font-bold text-xl ${result.finalTax > 0 ? 'bg-red-600 text-white' : 'bg-green-600 text-white'} border-t border-gray-300 print:bg-white print:text-black print:border-b-4`}>
             <td className="py-4 px-4">{result.finalTax > 0 ? '5. ภาษีที่ต้องชำระเพิ่ม' : '5. ยอดเงินภาษีที่ได้รับคืน'}</td>
             <td className="py-4 px-4 text-right" colSpan={2}>
                {Math.abs(result.finalTax).toLocaleString()} บาท
             </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
