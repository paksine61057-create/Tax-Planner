import React from 'react';
import { TaxResult } from '../types';

export const TaxBreakdownTable: React.FC<{ result: TaxResult }> = ({ result }) => {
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
          {/* Income */}
          <tr>
            <td className="py-2 px-4 text-gray-800 font-medium">1. เงินได้พึงประเมิน (Total Income)</td>
            <td className="py-2 px-4 text-right font-semibold text-gray-900">{result.totalIncome.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-gray-300">-</td>
          </tr>
          {/* Expenses */}
          <tr>
            <td className="py-2 px-4 text-gray-600 pl-6">หัก ค่าใช้จ่าย (50% ไม่เกิน 100,000)</td>
            <td className="py-2 px-4 text-right text-red-600">-{result.totalExpenses.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-gray-300">-</td>
          </tr>
          {/* Deductions */}
          <tr>
            <td className="py-2 px-4 text-gray-600 pl-6">หัก ค่าลดหย่อนรวม (Deductions)</td>
            <td className="py-2 px-4 text-right text-red-600">-{result.totalDeductions.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-gray-300">-</td>
          </tr>
          {/* Net Income */}
          <tr className="bg-indigo-50/50 print:bg-gray-50">
            <td className="py-2 px-4 text-indigo-800 font-bold">2. เงินได้สุทธิ (Net Taxable Income)</td>
            <td className="py-2 px-4 text-right text-indigo-800 font-bold border-t border-indigo-100">{result.netIncome.toLocaleString()}</td>
            <td className="py-2 px-4 text-right text-gray-300">-</td>
          </tr>
          
          {/* Brackets */}
          <tr>
            <td colSpan={3} className="py-2 px-4 text-xs font-semibold text-gray-500 bg-gray-50 print:bg-gray-100">การคำนวณภาษีตามขั้นบันได</td>
          </tr>
          {result.taxBrackets.map((b, i) => (
             <tr key={i} className="text-gray-600 text-xs hover:bg-gray-50">
                <td className="py-1 px-4 pl-8 border-l-2 border-transparent hover:border-tax-300">
                   {b.rangeStart.toLocaleString()} - {b.rangeEnd === 0 ? 'ขึ้นไป' : b.rangeEnd.toLocaleString()} 
                   <span className="ml-2 inline-block px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px] font-medium">
                     {b.rate * 100}%
                   </span>
                </td>
                <td className="py-1 px-4 text-right text-gray-400">
                   <span className="text-[10px] mr-1">ฐาน</span>
                   {b.incomeInBracket.toLocaleString()}
                </td>
                <td className="py-1 px-4 text-right text-gray-800 font-medium">{b.taxAmount.toLocaleString()}</td>
             </tr>
          ))}

          {/* Tax Payable */}
          <tr className="bg-gray-50 font-bold text-gray-800 border-t-2 border-gray-200">
             <td className="py-3 px-4">3. ภาษีที่ต้องชำระ (Tax Payable)</td>
             <td className="py-3 px-4 text-right"></td>
             <td className="py-3 px-4 text-right text-lg">{result.taxPayable.toLocaleString()}</td>
          </tr>
           {/* WHT */}
           <tr>
            <td className="py-2 px-4 text-gray-600">4. หัก ณ ที่จ่ายแล้ว (Withholding Tax)</td>
            <td className="py-2 px-4 text-right"></td>
            <td className="py-2 px-4 text-right text-red-600">-{result.taxWithheld.toLocaleString()}</td>
          </tr>
           {/* Final */}
           <tr className={`font-bold text-lg ${result.finalTax > 0 ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'} border-t border-gray-300`}>
             <td className="py-4 px-4">{result.finalTax > 0 ? '5. ภาษีที่ต้องจ่ายเพิ่ม' : '5. ภาษีที่ได้รับคืน'}</td>
             <td className="py-4 px-4 text-right" colSpan={2}>
                {Math.abs(result.finalTax).toLocaleString()} บาท
             </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};