import React from 'react';
import { TaxResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Wallet, PiggyBank, Receipt, TrendingDown, ArrowRight } from 'lucide-react';

interface TaxSummaryProps {
  result: TaxResult;
}

const COLORS = ['#4f46e5', '#8b5cf6', '#ec4899', '#ef4444']; // Indigo, Purple, Pink, Red

export const TaxSummary: React.FC<TaxSummaryProps> = ({ result }) => {
  const data = [
    { name: 'ค่าใช้จ่าย', value: result.totalExpenses },
    { name: 'ค่าลดหย่อน', value: result.totalDeductions },
    { name: 'เงินได้สุทธิ', value: result.netIncome },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 sticky top-24">
      <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Wallet className="w-6 h-6 text-tax-600" />
        สรุปภาษีของคุณ
      </h2>

      {/* Primary Result Card */}
      <div className={`rounded-xl p-6 mb-6 text-center text-white shadow-lg shadow-indigo-100 ${result.finalTax > 0 ? 'bg-gradient-to-r from-red-500 to-pink-600' : 'bg-gradient-to-r from-tax-600 to-purple-600'}`}>
        <p className="text-sm opacity-90 mb-1 font-medium">
          {result.finalTax > 0 ? 'ภาษีที่ต้องจ่ายเพิ่ม' : 'ภาษีที่ได้รับคืน'}
        </p>
        <div className="text-4xl font-bold tracking-tight">
          {Math.abs(result.finalTax).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          <span className="text-lg font-normal ml-1">บาท</span>
        </div>
        <div className="mt-4 pt-4 border-t border-white/20 flex justify-between text-sm">
           <span>ภาษีที่คำนวณได้: {result.taxPayable.toLocaleString()}</span>
           <span>หัก ณ ที่จ่าย: {result.taxWithheld.toLocaleString()}</span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-64 mb-6 relative">
         <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <RechartsTooltip formatter={(value: number) => value.toLocaleString()} />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
         </ResponsiveContainer>
         <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
                <span className="text-xs text-gray-500">เงินได้สุทธิ</span>
                <p className="font-bold text-gray-800">{result.netIncome.toLocaleString()}</p>
            </div>
         </div>
      </div>

      {/* Deduction Highlight */}
      <div className="space-y-3">
         <h3 className="font-semibold text-gray-700 flex items-center gap-2 text-sm">
            <TrendingDown className="w-4 h-4 text-tax-600" />
            รายการลดหย่อนสูงสุด
         </h3>
         {result.deductionDetails
           .sort((a, b) => b.amount - a.amount)
           .slice(0, 3)
           .map((item, idx) => (
             <div key={idx} className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded border border-gray-100">
                <span className="text-gray-600 truncate mr-2">{item.label}</span>
                <span className="font-medium text-tax-700">{item.amount.toLocaleString()}</span>
             </div>
           ))}
          {result.deductionDetails.length > 3 && (
             <p className="text-xs text-center text-gray-400">และรายการอื่นๆ ...</p>
          )}
      </div>

      <div className="mt-6 pt-6 border-t border-gray-100">
        <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-gray-500">เงินได้ทั้งปี</span>
            <span className="font-semibold">{result.totalIncome.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-gray-500">หักค่าใช้จ่าย (สูงสุด 100,000)</span>
            <span className="text-red-500 font-medium">-{result.totalExpenses.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-center text-sm mb-2">
            <span className="text-gray-500">หักค่าลดหย่อน</span>
            <span className="text-red-500 font-medium">-{result.totalDeductions.toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};