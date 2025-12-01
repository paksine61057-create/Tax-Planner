import React, { useState, useMemo } from 'react';
import { InputGroup } from './components/InputGroup';
import { TaxSummary } from './components/TaxSummary';
import { TaxBreakdownTable } from './components/TaxBreakdownTable';
import { calculateTax } from './utils/taxLogic';
import { TaxData } from './types';
import { 
  Calculator, User, Heart, Banknote, ShoppingBag, 
  Home, Zap, Info, ChevronDown, ChevronUp, Receipt, TrendingDown, Printer 
} from 'lucide-react';

// Initial state
const initialData: TaxData = {
  income: 0,
  withholdingTax: 0,
  isElderly: false,
  maritalStatus: 'single',
  childrenBefore61: 0,
  childrenAfter61: 0,
  parentsCare: 0,
  disabilityCare: 0,
  pregnancyCost: 0,
  socialSecurity: 0, 
  lifeInsurance: 0,
  healthInsurance: 0,
  parentHealthInsurance: 0,
  pensionInsurance: 0,
  pvf: 0,
  rmf: 0,
  nsf: 0,
  tesgx: 0,
  donationGeneral: 0,
  donationEducationSport: 0,
  donationPolitical: 0,
  homeLoanInterest: 0,
  easyReceiptGeneral: 0,
  easyReceiptOtop: 0,
  homeConstruction: 0,
  cctvZone: 0,
  artPurchase: 0,
  socialEnterprise: 0,
  travelMainCity: 0,
  travelSecondCity: 0,
  solarRooftop: 0,
  isSolarLawPassed: false
};

const SectionHeader: React.FC<{ 
  title: string; 
  icon: React.ReactNode; 
  isOpen: boolean; 
  toggle: () => void;
  subTitle?: string;
}> = ({ title, icon, isOpen, toggle, subTitle }) => (
  <button 
    onClick={toggle}
    className="w-full flex items-center justify-between p-4 bg-white hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
  >
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded-lg ${isOpen ? 'bg-tax-100 text-tax-700' : 'bg-gray-100 text-gray-500'}`}>
        {icon}
      </div>
      <div className="text-left">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        {subTitle && <p className="text-xs text-gray-500">{subTitle}</p>}
      </div>
    </div>
    {isOpen ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
  </button>
);

// Mapping for Input Labels in Print View
const labelMap: Partial<Record<keyof TaxData, string>> = {
  income: "เงินได้พึงประเมินทั้งปี",
  withholdingTax: "ภาษีหัก ณ ที่จ่าย",
  childrenBefore61: "บุตร (ก่อนปี 61)",
  childrenAfter61: "บุตร (หลังปี 61)",
  parentsCare: "อุปการะบิดามารดา",
  disabilityCare: "อุปการะคนพิการ",
  pregnancyCost: "ค่าฝากครรภ์/คลอดบุตร",
  socialSecurity: "ประกันสังคม",
  lifeInsurance: "เบี้ยประกันชีวิต",
  healthInsurance: "เบี้ยประกันสุขภาพ",
  parentHealthInsurance: "ประกันสุขภาพบิดามารดา",
  pensionInsurance: "ประกันบำนาญ",
  pvf: "กองทุนสำรองเลี้ยงชีพ/กบข.",
  rmf: "RMF",
  nsf: "กอช.",
  tesgx: "ThaiESG (TESGX)",
  homeLoanInterest: "ดอกเบี้ยบ้าน",
  easyReceiptGeneral: "Easy E-Receipt (ทั่วไป)",
  easyReceiptOtop: "Easy E-Receipt (OTOP)",
  homeConstruction: "ค่าสร้างบ้านใหม่",
  cctvZone: "CCTV (เขตพิเศษ)",
  artPurchase: "ซื้องานศิลปะ",
  socialEnterprise: "วิสาหกิจเพื่อสังคม",
  travelMainCity: "เที่ยวเมืองหลัก",
  travelSecondCity: "เที่ยวเมืองรอง",
  solarRooftop: "Solar Rooftop",
  donationEducationSport: "บริจาคการศึกษา/กีฬา (2เท่า)",
  donationPolitical: "บริจาคพรรคการเมือง",
  donationGeneral: "บริจาคทั่วไป",
};

export default function App() {
  const [data, setData] = useState<TaxData>(initialData);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    income: true,
    personal: false,
    insurance: false,
    investment: false,
    stimulus: true,
    donation: false
  });

  const updateData = (key: keyof TaxData, value: any) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const result = useMemo(() => calculateTax(data), [data]);

  const handlePrint = () => {
    window.print();
  };

  // Filter inputs that have values for the print view
  const activeInputs = Object.entries(data).filter(([key, val]) => {
    if (key === 'isElderly' || key === 'isSolarLawPassed' || key === 'maritalStatus') return false;
    return typeof val === 'number' && val > 0;
  });

  return (
    <div className="min-h-screen pb-12">
      
      {/* 1. Normal Web View (Hidden on Print) */}
      <div className="no-print">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="relative group">
                 <div className="absolute -inset-0.5 bg-gradient-to-r from-tax-600 to-purple-600 rounded-full opacity-75 blur opacity-40 group-hover:opacity-75 transition duration-200"></div>
                 <div className="relative bg-white rounded-full p-1 shadow-md">
                   <img 
                    src="https://img5.pic.in.th/file/secure-sv1/575908161_1205303711414348_6705114472669962064_n.jpg" 
                    alt="Tax Planner Logo" 
                    className="w-16 h-16 rounded-full object-cover"
                   />
                 </div>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-900">MONEY MINDS.</h1>
                  <span className="text-tax-600 font-bold text-lg">Tax Planner</span>
                </div>
                <div className="text-xs text-gray-500 font-medium">
                  วางแผนภาษีปี 2568 ง่ายๆ เข้าใจได้ทุกคน
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handlePrint}
                className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition-colors text-sm font-medium shadow-sm"
              >
                <Printer className="w-4 h-4" />
                พิมพ์ / บันทึก PDF
              </button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Inputs */}
            <div className="lg:col-span-8 space-y-4">
              
              {/* 1. Income Section */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <SectionHeader 
                  title="เงินได้และภาษีหัก ณ ที่จ่าย" 
                  subTitle="เริ่มต้นด้วยการกรอกรายได้ทั้งปีของคุณ"
                  icon={<Banknote className="w-5 h-5" />} 
                  isOpen={openSections.income} 
                  toggle={() => toggleSection('income')} 
                />
                {openSections.income && (
                  <div className="p-6 bg-gray-50/50 space-y-4">
                    <InputGroup 
                      label="เงินได้พึงประเมินทั้งปี (เงินเดือน+โบนัส+อื่นๆ)" 
                      value={data.income} 
                      onChange={v => updateData('income', v)} 
                      description="รวมเงินได้ทุกประเภทตามมาตรา 40(1)-(8) (ระบบจะคำนวณหักค่าใช้จ่าย 100,000 บาทให้อัตโนมัติ)"
                    />
                    <InputGroup 
                      label="ภาษีที่ถูกหัก ณ ที่จ่ายไว้แล้ว" 
                      value={data.withholdingTax} 
                      onChange={v => updateData('withholdingTax', v)} 
                      description="ดูได้จากหนังสือรับรองการหักภาษี (50 ทวิ)"
                    />
                  </div>
                )}
              </div>

              {/* 2. Personal Section */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <SectionHeader 
                  title="ภาระส่วนตัวและครอบครัว" 
                  subTitle="ลดหย่อนตนเอง ผู้สูงอายุ คู่สมรส บุตร และบิดามารดา"
                  icon={<User className="w-5 h-5" />} 
                  isOpen={openSections.personal} 
                  toggle={() => toggleSection('personal')} 
                />
                {openSections.personal && (
                  <div className="p-6 bg-gray-50/50 space-y-4">
                    
                    {/* Elderly Toggle */}
                    <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg mb-4 flex items-center justify-between">
                       <div className="flex items-center gap-2">
                           <input 
                              type="checkbox" 
                              id="elderlyToggle"
                              checked={data.isElderly}
                              onChange={(e) => updateData('isElderly', e.target.checked)}
                              className="w-5 h-5 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                            />
                            <label htmlFor="elderlyToggle" className="text-sm font-medium text-gray-800 cursor-pointer">
                              ผู้มีเงินได้อายุ 65 ปีขึ้นไป (ยกเว้นเงินได้ 190,000 บาทแรก)
                            </label>
                       </div>
                       <User className="w-4 h-4 text-indigo-400"/>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">สถานะภาพ</label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { id: 'single', label: 'โสด' },
                          { id: 'married_no_income', label: 'คู่สมรสไม่มีเงินได้' },
                          { id: 'married_income', label: 'คู่สมรสมีเงินได้ (แยกยื่น)' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => updateData('maritalStatus', opt.id)}
                            className={`px-4 py-2 rounded-lg text-sm border transition-all ${
                              data.maritalStatus === opt.id 
                              ? 'bg-tax-50 border-tax-500 text-tax-700 font-bold shadow-sm' 
                              : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputGroup 
                        label="จำนวนบุตร (เกิดก่อน พ.ศ. 2561)" 
                        value={data.childrenBefore61} 
                        onChange={v => updateData('childrenBefore61', v)} 
                        suffix="คน"
                        description="ลดหย่อน 30,000 บาท/คน"
                      />
                      <InputGroup 
                        label="จำนวนบุตร (เกิดหลัง พ.ศ. 2561)" 
                        value={data.childrenAfter61} 
                        onChange={v => updateData('childrenAfter61', v)} 
                        suffix="คน"
                        description="คนแรก 30,000 คนที่สองเป็นต้นไป 60,000"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputGroup 
                        label="จำนวนบิดามารดาที่ดูแล" 
                        value={data.parentsCare} 
                        onChange={v => updateData('parentsCare', v)} 
                        suffix="ท่าน"
                        description="อายุ 60 ปี+ รายได้ไม่เกิน 30,000/ปี"
                      />
                      <InputGroup 
                        label="จำนวนผู้พิการที่ดูแล" 
                        value={data.disabilityCare} 
                        onChange={v => updateData('disabilityCare', v)} 
                        suffix="คน"
                        description="ลดหย่อน 60,000 บาท/คน"
                      />
                    </div>

                    <InputGroup 
                        label="ค่าฝากครรภ์และค่าคลอดบุตร" 
                        value={data.pregnancyCost} 
                        onChange={v => updateData('pregnancyCost', v)} 
                        description="ตามจริงสูงสุดไม่เกิน 60,000 บาท"
                    />
                  </div>
                )}
              </div>

              {/* 3. Asset & Stimulus 2568 */}
              <div className="bg-white rounded-xl shadow-sm border border-tax-200 overflow-hidden ring-1 ring-tax-100">
                <SectionHeader 
                  title="อสังหาริมทรัพย์และมาตรการกระตุ้นเศรษฐกิจ 2568" 
                  subTitle="ดอกเบี้ยบ้าน, สร้างบ้าน, Easy E-Receipt, เที่ยวดีมีคืน"
                  icon={<Home className="w-5 h-5 text-tax-600" />} 
                  isOpen={openSections.stimulus} 
                  toggle={() => toggleSection('stimulus')} 
                />
                {openSections.stimulus && (
                  <div className="p-6 bg-tax-50/40 space-y-6">
                    
                    {/* Home Interest & Construction */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <InputGroup 
                          label="ดอกเบี้ยเงินกู้ยืมเพื่อที่อยู่อาศัย (ทั่วไป)" 
                          value={data.homeLoanInterest} 
                          onChange={v => updateData('homeLoanInterest', v)} 
                          max={100000}
                          description="ตามจริงสูงสุด 100,000 บาท"
                          icon={<Home className="w-4 h-4" />}
                        />
                        <InputGroup 
                          label="ค่าก่อสร้างบ้านใหม่ (ปี 67-68)" 
                          value={data.homeConstruction} 
                          onChange={v => updateData('homeConstruction', v)} 
                          description="ล้านละ 10,000 (สูงสุด 100,000)"
                        />
                    </div>

                    {/* Easy E-Receipt */}
                    <div className="bg-white p-4 rounded-lg border border-purple-100 shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-purple-100 rounded-full -mr-12 -mt-12 opacity-50 blur-xl"></div>
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2 relative z-10">
                         <Receipt className="w-4 h-4 text-orange-500"/> Easy E-Receipt 2.0
                         <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-normal">16 ม.ค. - 28 ก.พ. 68</span>
                      </h4>
                      <p className="text-xs text-gray-500 mb-3 relative z-10">สูงสุดรวม 50,000 บาท (สินค้าทั่วไป max 30,000 + ส่วนที่เหลือ OTOP)</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                        <InputGroup 
                          label="สินค้า/บริการทั่วไป (e-Tax Invoice)" 
                          value={data.easyReceiptGeneral} 
                          onChange={v => updateData('easyReceiptGeneral', v)} 
                          max={30000}
                          description="สูงสุด 30,000 บาท"
                        />
                        <InputGroup 
                          label="สินค้า OTOP / วิสาหกิจชุมชน" 
                          value={data.easyReceiptOtop} 
                          onChange={v => updateData('easyReceiptOtop', v)} 
                          description="เพิ่มวงเงินให้ครบ 50,000 บาท"
                        />
                      </div>
                    </div>

                    {/* Travel */}
                    <div className="bg-white p-4 rounded-lg border border-blue-100 shadow-sm relative overflow-hidden">
                       <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100 rounded-full -mr-12 -mt-12 opacity-50 blur-xl"></div>
                      <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2 relative z-10">
                         <ShoppingBag className="w-4 h-4 text-blue-500"/> เที่ยวดี มีคืน 2568
                         <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-normal">29 ต.ค. - 15 ธ.ค. 68</span>
                      </h4>
                      <p className="text-xs text-gray-500 mb-3 relative z-10">ลดหย่อนตามจริง (เมืองหลัก) หรือ 1.5 เท่า (เมืองรอง) รวมสูงสุด 30,000 บาท</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                        <InputGroup 
                          label="ค่าใช้จ่ายเที่ยวเมืองหลัก" 
                          value={data.travelMainCity} 
                          onChange={v => updateData('travelMainCity', v)} 
                          description="โรงแรม/ที่พักในจังหวัดท่องเที่ยวหลัก"
                        />
                        <InputGroup 
                          label="ค่าใช้จ่ายเที่ยวเมืองรอง" 
                          value={data.travelSecondCity} 
                          onChange={v => updateData('travelSecondCity', v)} 
                          description="นำไปคำนวณสิทธิ 1.5 เท่าอัตโนมัติ"
                        />
                      </div>
                    </div>

                    {/* Others */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <InputGroup 
                        label="ซื้องานศิลปะ" 
                        value={data.artPurchase} 
                        onChange={v => updateData('artPurchase', v)} 
                        description="สูงสุด 100,000 บาท"
                      />
                       <InputGroup 
                        label="ลงทุนวิสาหกิจเพื่อสังคม" 
                        value={data.socialEnterprise} 
                        onChange={v => updateData('socialEnterprise', v)} 
                        description="สูงสุด 100,000 บาท"
                      />
                      <InputGroup 
                        label="CCTV (เขตพัฒนาพิเศษ)" 
                        value={data.cctvZone} 
                        onChange={v => updateData('cctvZone', v)} 
                        description="หักได้ตามจริง"
                      />
                    </div>

                     {/* Solar - Pending */}
                     <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                        <div className="flex items-center gap-2 mb-3">
                            <input 
                              type="checkbox" 
                              id="solarToggle"
                              checked={data.isSolarLawPassed}
                              onChange={(e) => updateData('isSolarLawPassed', e.target.checked)}
                              className="w-4 h-4 text-yellow-600 rounded border-gray-300 focus:ring-yellow-500"
                            />
                            <label htmlFor="solarToggle" className="text-sm font-medium text-gray-800">
                              คำนวณรวม Solar Rooftop (ร่างกฎหมาย)
                            </label>
                            <span className="text-xs bg-yellow-200 text-yellow-800 px-2 rounded">รอประกาศ</span>
                        </div>
                        <InputGroup 
                          label="ค่าติดตั้ง Solar Rooftop" 
                          value={data.solarRooftop} 
                          onChange={v => updateData('solarRooftop', v)} 
                          description="สูงสุด 200,000 บาท (ต้องติ๊กถูกเพื่อเปิดใช้งาน)"
                          disabled={!data.isSolarLawPassed}
                        />
                     </div>

                  </div>
                )}
              </div>

              {/* 4. Insurance Section */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <SectionHeader 
                  title="ประกันและการออม" 
                  subTitle="ประกันสังคม ประกันชีวิต ประกันสุขภาพ"
                  icon={<Heart className="w-5 h-5" />} 
                  isOpen={openSections.insurance} 
                  toggle={() => toggleSection('insurance')} 
                />
                {openSections.insurance && (
                  <div className="p-6 bg-gray-50/50 space-y-4">
                    <InputGroup 
                      label="ประกันสังคม" 
                      value={data.socialSecurity} 
                      onChange={v => updateData('socialSecurity', v)} 
                      max={9000}
                      description="สูงสุด 9,000 บาท"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputGroup 
                        label="เบี้ยประกันชีวิตทั่วไป" 
                        value={data.lifeInsurance} 
                        onChange={v => updateData('lifeInsurance', v)} 
                        description="สูงสุด 100,000 บาท"
                      />
                      <InputGroup 
                        label="เบี้ยประกันสุขภาพตนเอง" 
                        value={data.healthInsurance} 
                        onChange={v => updateData('healthInsurance', v)} 
                        description="สูงสุด 25,000 (รวมประกันชีวิตไม่เกิน 1แสน)"
                      />
                    </div>
                    <InputGroup 
                        label="เบี้ยประกันสุขภาพบิดามารดา" 
                        value={data.parentHealthInsurance} 
                        onChange={v => updateData('parentHealthInsurance', v)} 
                        description="สูงสุด 15,000 บาท"
                      />
                  </div>
                )}
              </div>

              {/* 5. Investment (TESG, RMF, SSF is gone) */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <SectionHeader 
                  title="กองทุนและการลงทุน (ลดหย่อนภาษี)" 
                  subTitle="TESGX (ใหม่), RMF, กบข., กอช."
                  icon={<TrendingDown className="w-5 h-5" />} 
                  isOpen={openSections.investment} 
                  toggle={() => toggleSection('investment')} 
                />
                {openSections.investment && (
                  <div className="p-6 bg-gray-50/50 space-y-4">
                    
                    {/* TESGX Highlight */}
                    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 p-4 rounded-lg mb-4">
                      <h4 className="font-semibold text-indigo-800 mb-1">กองทุน ThaiESG (TESGX) ปี 2568</h4>
                      <p className="text-xs text-indigo-600 mb-3">
                        ซื้อใหม่ (1 พ.ค.-30 มิ.ย. 68) หรือ โอน LTF เดิม. ลดหย่อน 30% ของรายได้ ไม่เกิน 300,000 บาท
                      </p>
                      <InputGroup 
                        label="ยอดซื้อ/โอน TESGX" 
                        value={data.tesgx} 
                        onChange={v => updateData('tesgx', v)} 
                        description="สูงสุด 300,000 บาท (แยกวงเงินจาก RMF/กบข.)"
                      />
                    </div>

                    <p className="text-sm font-medium text-gray-700 pt-2 border-t">กลุ่มเกษียณ (รวมกันไม่เกิน 500,000 บาท)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <InputGroup 
                        label="RMF (กองทุนรวมเพื่อการเลี้ยงชีพ)" 
                        value={data.rmf} 
                        onChange={v => updateData('rmf', v)} 
                        description="ไม่เกิน 30% ของรายได้"
                      />
                      <InputGroup 
                        label="กองทุนสำรองเลี้ยงชีพ / กบข." 
                        value={data.pvf} 
                        onChange={v => updateData('pvf', v)} 
                        description="ไม่เกิน 15% ของรายได้"
                      />
                      <InputGroup 
                        label="เบี้ยประกันชีวิตแบบบำนาญ" 
                        value={data.pensionInsurance} 
                        onChange={v => updateData('pensionInsurance', v)} 
                        description="สูงสุด 200,000 (ต้องทำประกันชีวิตทั่วไปครบแสนก่อน)"
                      />
                       <InputGroup 
                        label="กอช. (กองทุนการออมแห่งชาติ)" 
                        value={data.nsf} 
                        onChange={v => updateData('nsf', v)} 
                        description="สูงสุด 30,000 บาท"
                      />
                    </div>
                    <div className="text-xs text-red-500 mt-2 flex items-start gap-1">
                      <Info className="w-4 h-4 mt-0.5" />
                      <span>หมายเหตุ: SSF หมดเขตปี 2567 ปีนี้ไม่สามารถซื้อลดหย่อนได้</span>
                    </div>
                  </div>
                )}
              </div>

              {/* 6. Donations */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <SectionHeader 
                  title="เงินบริจาค" 
                  subTitle="บริจาคทั่วไป, การศึกษา, กีฬา, โรงพยาบาล"
                  icon={<Heart className="w-5 h-5" />} 
                  isOpen={openSections.donation} 
                  toggle={() => toggleSection('donation')} 
                />
                {openSections.donation && (
                  <div className="p-6 bg-gray-50/50 space-y-4">
                     <InputGroup 
                        label="บริจาคเพื่อการศึกษา / กีฬา / รพ.รัฐ (ลดหย่อน 2 เท่า)" 
                        value={data.donationEducationSport} 
                        onChange={v => updateData('donationEducationSport', v)} 
                        description="ระบบจะคำนวณ 2 เท่าให้อัตโนมัติ (ไม่เกิน 10% ของเงินได้คงเหลือ)"
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <InputGroup 
                          label="บริจาคทั่วไป / มูลนิธิ" 
                          value={data.donationGeneral} 
                          onChange={v => updateData('donationGeneral', v)} 
                        />
                         <InputGroup 
                          label="บริจาคพรรคการเมือง" 
                          value={data.donationPolitical} 
                          onChange={v => updateData('donationPolitical', v)} 
                          max={10000}
                          description="สูงสุด 10,000 บาท"
                        />
                      </div>
                  </div>
                )}
              </div>

            </div>

            {/* Right Column: Sticky Summary */}
            <div className="lg:col-span-4 space-y-6">
              <TaxSummary result={result} />
              
              {/* Detailed Breakdown Table */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-gray-500" />
                  ตารางสรุปการคำนวณ
                </h3>
                <TaxBreakdownTable result={result} />
                <div className="mt-4 text-center">
                    <button 
                      onClick={handlePrint}
                      className="inline-flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      <Printer className="w-4 h-4" />
                      กดเพื่อพิมพ์รายงานสรุป (Ctrl+P)
                    </button>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* 2. Print Layout (Visible ONLY on Print) */}
      <div className="print-only p-8 bg-white text-black max-w-[210mm] mx-auto">
        {/* Header Report */}
        <div className="flex items-center justify-between mb-8 border-b-2 border-gray-800 pb-4">
            <div className="flex items-center gap-4">
                <img 
                  src="https://img5.pic.in.th/file/secure-sv1/575908161_1205303711414348_6705114472669962064_n.jpg" 
                  className="w-20 h-20 rounded-full border border-gray-300"
                />
                <div>
                    <h1 className="text-4xl font-black tracking-tighter mb-1">MONEY MINDS.</h1>
                    <p className="text-lg text-gray-600 font-medium">รายงานสรุปภาษีเงินได้บุคคลธรรมดา ปี 2568</p>
                </div>
            </div>
            <div className="text-right">
                <p className="text-sm text-gray-500">วันที่พิมพ์เอกสาร</p>
                <p className="font-semibold">{new Date().toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
        </div>
        
        {/* Summary Cards Row */}
        <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-50 p-4 rounded border border-gray-200 text-center">
                <p className="text-sm text-gray-500 mb-1">เงินได้ทั้งปี</p>
                <p className="text-xl font-bold text-gray-800">{result.totalIncome.toLocaleString()}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded border border-gray-200 text-center">
                <p className="text-sm text-gray-500 mb-1">ค่าลดหย่อนรวม</p>
                <p className="text-xl font-bold text-red-600">{result.totalDeductions.toLocaleString()}</p>
            </div>
            <div className={`p-4 rounded border text-center ${result.finalTax > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
                <p className="text-sm text-gray-500 mb-1">{result.finalTax > 0 ? 'ภาษีที่ต้องจ่ายเพิ่ม' : 'ภาษีที่ได้รับคืน'}</p>
                <p className={`text-xl font-bold ${result.finalTax > 0 ? 'text-red-700' : 'text-green-700'}`}>
                  {Math.abs(result.finalTax).toLocaleString()}
                </p>
            </div>
        </div>

        {/* 1. Tax Calculation Breakdown */}
        <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 border-l-4 border-indigo-600 pl-3 flex items-center">
              1. รายละเอียดการคำนวณภาษี (Calculation)
            </h2>
            <TaxBreakdownTable result={result} />
        </div>

        {/* 2. Effective Deduction List */}
        <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 border-l-4 border-indigo-600 pl-3">
              2. รายการค่าลดหย่อนภาษีที่ใช้สิทธิ (Actual Deductions)
            </h2>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 border-b border-gray-200">
                    <tr>
                        <th className="p-3 text-left font-semibold text-gray-700">รายการลดหย่อน</th>
                        <th className="p-3 text-left font-semibold text-gray-700">หมวดหมู่</th>
                        <th className="p-3 text-right font-semibold text-gray-700">จำนวนเงินที่ลดหย่อนได้จริง (บาท)</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {result.deductionDetails.map((d, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                            <td className="p-3 text-gray-800">{d.label}</td>
                            <td className="p-3 text-gray-500 text-xs uppercase tracking-wide">{d.category}</td>
                            <td className="p-3 text-right font-medium">{d.amount.toLocaleString()}</td>
                        </tr>
                    ))}
                      <tr className="bg-gray-50 font-bold border-t border-gray-200">
                        <td className="p-3" colSpan={2}>รวมค่าลดหย่อนทั้งหมด</td>
                        <td className="p-3 text-right text-indigo-700">{result.totalDeductions.toLocaleString()}</td>
                    </tr>
                </tbody>
              </table>
            </div>
        </div>

        {/* 3. Input Data Record (NEW) */}
        <div className="mb-6">
            <h2 className="text-xl font-bold mb-4 border-l-4 border-gray-600 pl-3 text-gray-700">
              3. บันทึกข้อมูลที่คุณกรอก (Input Data Record)
            </h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm text-gray-600">
                <div className="col-span-2 pb-2 mb-2 border-b border-gray-200 font-medium text-gray-400 text-xs">
                  รายการตัวเลขที่คุณกรอกเข้ามาในระบบ (สำหรับตรวจสอบความถูกต้อง)
                </div>
                {activeInputs.length === 0 && <p className="col-span-2 italic text-gray-400">ไม่มีข้อมูลนำเข้าเพิ่มเติม</p>}
                
                {data.isElderly && (
                   <div className="flex justify-between col-span-2 sm:col-span-1 border-b border-gray-100 py-1">
                      <span>ผู้มีเงินได้อายุ 65 ปีขึ้นไป</span>
                      <span className="font-medium text-gray-900">ใช่</span>
                   </div>
                )}
                
                {activeInputs.map(([key, val]) => (
                   <div key={key} className="flex justify-between col-span-2 sm:col-span-1 border-b border-gray-100 py-1">
                      <span>{labelMap[key as keyof TaxData] || key}</span>
                      <span className="font-medium text-gray-900">{(val as number).toLocaleString()}</span>
                   </div>
                ))}
            </div>
        </div>

        <div className="text-center text-xs text-gray-400 mt-12 border-t pt-4">
           เอกสารนี้จัดทำโดย MONEY MINDS. Tax Planner Application • ข้อมูลใช้เพื่อการวางแผนภาษีเบื้องต้นเท่านั้น
        </div>
      </div>

    </div>
  );
}