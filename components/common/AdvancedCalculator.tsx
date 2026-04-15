import React, { useState, useMemo } from 'react';
import { calculatePIPayment, calculateIOPayment } from '../../hooks/useMortgageCalculations';

const AdvancedCalculator: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'standard' | 'mortgage' | 'tax' | 'income'>('standard');
    
    // Standard Calculator State
    const [standardDisplay, setStandardDisplay] = useState('0');
    const [standardMemory, setStandardMemory] = useState<number | null>(null);
    const [standardOperator, setStandardOperator] = useState<string | null>(null);
    const [standardNewNumber, setStandardNewNumber] = useState(true);

    // Mortgage / Repayment Calculator State
    const [mortgageAmount, setMortgageAmount] = useState(500000);
    const [mortgageRate, setMortgageRate] = useState(6.0);
    const [mortgageTerm, setMortgageTerm] = useState(30);
    const [mortgageType, setMortgageType] = useState<'P&I' | 'IO'>('P&I');
    
    // Tax Calculator State (2025-26 Brackets)
    const [taxableIncome, setTaxableIncome] = useState(100000);
    
    // Income Converter State
    const [incomeBase, setIncomeBase] = useState(100000);
    const [incomeBaseFreq, setIncomeBaseFreq] = useState<'annually' | 'monthly' | 'fortnightly' | 'weekly'>('annually');

    const formatCurrency = (value: number) => new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 0 }).format(value);

    // Standard Calculator Logic
    const handleStandardClick = (val: string) => {
        if (['+', '-', '*', '/'].includes(val)) {
            if (standardOperator && !standardNewNumber) {
                handleStandardEqual();
            }
            setStandardOperator(val);
            setStandardMemory(parseFloat(standardDisplay));
            setStandardNewNumber(true);
        } else if (val === '=') {
            handleStandardEqual();
        } else if (val === 'C') {
            setStandardDisplay('0');
            setStandardMemory(null);
            setStandardOperator(null);
            setStandardNewNumber(true);
        } else {
            if (standardNewNumber) {
                setStandardDisplay(val);
                setStandardNewNumber(false);
            } else {
                setStandardDisplay(standardDisplay === '0' ? val : standardDisplay + val);
            }
        }
    };

    const handleStandardEqual = () => {
        if (standardOperator && standardMemory !== null) {
            const current = parseFloat(standardDisplay);
            let result = 0;
            if (standardOperator === '+') result = standardMemory + current;
            if (standardOperator === '-') result = standardMemory - current;
            if (standardOperator === '*') result = standardMemory * current;
            if (standardOperator === '/') result = standardMemory / current;
            
            // Fix JS floating point issues
            result = Math.round(result * 100000000) / 100000000;
            setStandardDisplay(String(result));
            setStandardOperator(null);
            setStandardMemory(null);
            setStandardNewNumber(true);
        }
    };

    // Mortgage Computations
    const mortgageResult = useMemo(() => {
        if (mortgageType === 'IO') {
            const monthly = calculateIOPayment(mortgageAmount, mortgageRate, 'monthly');
            return { monthly, annually: monthly * 12 };
        } else {
            const monthly = calculatePIPayment(mortgageAmount, mortgageRate, mortgageTerm, 'monthly');
            return { monthly, annually: monthly * 12 };
        }
    }, [mortgageAmount, mortgageRate, mortgageTerm, mortgageType]);

    // Tax Computations 2025-26
    const taxResult = useMemo(() => {
        let tax = 0;
        let income = taxableIncome;
        
        // 0% up to $18,200
        // 16% on $18,201-$45k
        // 30% on $45k-$135k
        // 37% on $135k-$190k
        // 45% on $190k+
        
        if (income > 190000) {
            tax += (income - 190000) * 0.45;
            income = 190000;
        }
        if (income > 135000) {
            tax += (income - 135000) * 0.37;
            income = 135000;
        }
        if (income > 45000) {
            tax += (income - 45000) * 0.30;
            income = 45000;
        }
        if (income > 18200) {
            tax += (income - 18200) * 0.16;
        }

        // Medicare Levy 2% for > 18.2K (Simplified, ignoring low-income phase-in logic for precise bracket details requested)
        let medicare = 0;
        if (taxableIncome > 18200) {
            medicare = taxableIncome * 0.02;
        }

        return { tax, medicare, totalTax: tax + medicare, netIncome: taxableIncome - tax - medicare };
    }, [taxableIncome]);

    // Income computations
    const incomeResult = useMemo(() => {
        let annualGross = incomeBase;
        if (incomeBaseFreq === 'monthly') annualGross = incomeBase * 12;
        if (incomeBaseFreq === 'fortnightly') annualGross = incomeBase * (26);
        if (incomeBaseFreq === 'weekly') annualGross = incomeBase * (52);

        // Calculate tax for net
        let tax = 0;
        let inc = annualGross;
        if (inc > 190000) { tax += (inc - 190000) * 0.45; inc = 190000; }
        if (inc > 135000) { tax += (inc - 135000) * 0.37; inc = 135000; }
        if (inc > 45000) { tax += (inc - 45000) * 0.30; inc = 45000; }
        if (inc > 18200) { tax += (inc - 18200) * 0.16; }
        let medicare = annualGross > 18200 ? annualGross * 0.02 : 0;
        const totalTax = tax + medicare;
        const annualNet = annualGross - totalTax;

        return {
            gross: {
                annually: annualGross,
                monthly: annualGross / 12,
                fortnightly: annualGross / 26,
                weekly: annualGross / 52
            },
            net: {
                annually: annualNet,
                monthly: annualNet / 12,
                fortnightly: annualNet / 26,
                weekly: annualNet / 52
            }
        }
    }, [incomeBase, incomeBaseFreq]);

    const inputClasses = "w-full bg-[var(--input-bg-color)] p-2 rounded-md border border-[var(--input-border-color)] focus:outline-none focus:ring-2 focus:ring-[var(--input-border-focus-color)]";

    return (
        <div className="flex flex-col h-full bg-[var(--card-bg-color)] text-[var(--text-color)]">
            <div className="flex flex-wrap border-b border-[var(--border-color)] mb-4">
                {[
                    { id: 'standard', label: 'Standard' },
                    { id: 'mortgage', label: 'Mortgage' },
                    { id: 'tax', label: 'ATO Tax 25-26' },
                    { id: 'income', label: 'Income Freq.' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-4 py-2 text-sm font-semibold border-b-2 transition-colors ${activeTab === tab.id ? 'border-[var(--title-color)] text-[var(--title-color)]' : 'border-transparent text-[var(--text-color-muted)] hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto px-1 pb-4">
                {activeTab === 'standard' && (
                    <div className="max-w-xs mx-auto">
                        <div className="w-full bg-gray-100 dark:bg-black/20 text-right p-4 rounded-lg mb-4 text-3xl font-mono truncate shadow-inner">
                            {standardDisplay}
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {['7','8','9','/','4','5','6','*','1','2','3','-','C','0','=','+'].map(btn => (
                                <button
                                    key={btn}
                                    onClick={() => handleStandardClick(btn)}
                                    className={`p-4 text-lg font-bold rounded-lg shadow transition-colors ${
                                        ['/','*','-','+','='].includes(btn) 
                                            ? 'bg-[var(--title-color)] text-white hover:opacity-90' 
                                            : btn === 'C' 
                                                ? 'bg-red-500 text-white hover:bg-red-600'
                                                : 'bg-[var(--input-bg-color)] border border-[var(--border-color)] hover:bg-gray-50 dark:hover:bg-white/5'
                                    }`}
                                >
                                    {btn}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'mortgage' && (
                    <div className="space-y-4 max-w-sm mx-auto">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Loan Amount</label>
                            <input type="number" value={mortgageAmount} onChange={e => setMortgageAmount(parseFloat(e.target.value)||0)} className={inputClasses} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Interest Rate (%)</label>
                            <input type="number" step="0.1" value={mortgageRate} onChange={e => setMortgageRate(parseFloat(e.target.value)||0)} className={inputClasses} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Loan Term (Years)</label>
                            <input type="number" value={mortgageTerm} onChange={e => setMortgageTerm(parseFloat(e.target.value)||0)} className={inputClasses} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Repayment Type</label>
                            <select value={mortgageType} onChange={e => setMortgageType(e.target.value as any)} className={inputClasses}>
                                <option value="P&I">Principal & Interest</option>
                                <option value="IO">Interest Only</option>
                            </select>
                        </div>
                        
                        <div className="mt-6 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-center border border-indigo-100 dark:border-indigo-800">
                            <p className="text-sm font-semibold text-[var(--title-color)]">Estimated Monthly Repayment</p>
                            <p className="text-3xl font-black text-[var(--title-color)] my-2">{formatCurrency(mortgageResult.monthly)}</p>
                            <p className="text-xs text-[var(--text-color-muted)]">{formatCurrency(mortgageResult.annually)} Annually</p>
                        </div>
                    </div>
                )}

                {activeTab === 'tax' && (
                    <div className="space-y-4 max-w-sm mx-auto">
                        <div>
                            <label className="block text-xs font-semibold mb-1">Annual Taxable Income (Before Tax)</label>
                            <input type="number" value={taxableIncome} onChange={e => setTaxableIncome(parseFloat(e.target.value)||0)} className={inputClasses} />
                        </div>
                        
                        <div className="mt-6 p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800 space-y-3">
                            <h4 className="font-bold text-base text-orange-800 dark:text-orange-200 text-center border-b border-orange-200 pb-2 mb-2">2025/2026 Financial Year</h4>
                            <div className="flex justify-between text-sm"><span>Income Tax:</span><span className="font-semibold">{formatCurrency(taxResult.tax)}</span></div>
                            <div className="flex justify-between text-sm"><span>Medicare Levy (2%):</span><span className="font-semibold">{formatCurrency(taxResult.medicare)}</span></div>
                            <div className="flex justify-between text-base font-bold pt-2 border-t border-orange-200"><span>Total Tax:</span><span>{formatCurrency(taxResult.totalTax)}</span></div>
                            
                            <div className="mt-4 p-3 bg-white dark:bg-black/20 rounded-lg text-center shadow-sm">
                                <p className="text-xs font-semibold text-gray-500 mb-1">Net Income (After Tax)</p>
                                <p className="text-2xl font-black text-green-600">{formatCurrency(taxResult.netIncome)}</p>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'income' && (
                    <div className="space-y-4 max-w-sm mx-auto">
                        <div className="flex gap-2">
                             <div className="flex-grow">
                                <label className="block text-xs font-semibold mb-1">Gross Income Base</label>
                                <input type="number" value={incomeBase} onChange={e => setIncomeBase(parseFloat(e.target.value)||0)} className={inputClasses} />
                            </div>
                            <div className="w-1/3">
                                <label className="block text-xs font-semibold mb-1">Frequency</label>
                                <select value={incomeBaseFreq} onChange={e => setIncomeBaseFreq(e.target.value as any)} className={inputClasses}>
                                    <option value="annually">Annually</option>
                                    <option value="monthly">Monthly</option>
                                    <option value="fortnightly">Fortnightly</option>
                                    <option value="weekly">Weekly</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-[var(--border-color)]">
                            <h4 className="font-bold text-center mb-4">Gross to Net (After 25/26 Tax)</h4>
                            <div className="bg-[var(--input-bg-color)] border border-[var(--border-color)] rounded-lg overflow-hidden">
                                <table className="w-full text-sm">
                                    <thead className="bg-black/5 dark:bg-white/5 text-xs font-semibold">
                                        <tr>
                                            <th className="p-2 text-left">Frequency</th>
                                            <th className="p-2 text-right">Gross</th>
                                            <th className="p-2 text-right text-green-600">Net </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[var(--border-color)]">
                                        <tr><td className="p-2 font-medium">Annually</td><td className="p-2 text-right">{formatCurrency(incomeResult.gross.annually)}</td><td className="p-2 text-right font-bold text-green-600">{formatCurrency(incomeResult.net.annually)}</td></tr>
                                        <tr><td className="p-2 font-medium">Monthly</td><td className="p-2 text-right">{formatCurrency(incomeResult.gross.monthly)}</td><td className="p-2 text-right font-bold text-green-600">{formatCurrency(incomeResult.net.monthly)}</td></tr>
                                        <tr><td className="p-2 font-medium">Fortnightly</td><td className="p-2 text-right">{formatCurrency(incomeResult.gross.fortnightly)}</td><td className="p-2 text-right font-bold text-green-600">{formatCurrency(incomeResult.net.fortnightly)}</td></tr>
                                        <tr><td className="p-2 font-medium">Weekly</td><td className="p-2 text-right">{formatCurrency(incomeResult.gross.weekly)}</td><td className="p-2 text-right font-bold text-green-600">{formatCurrency(incomeResult.net.weekly)}</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <div className="mt-4 p-3 rounded-lg bg-yellow-50 text-yellow-800 text-xs border border-yellow-200">
                <strong>Disclaimer:</strong> The results provided by these calculators are illustrative estimates only. They do not constitute financial or tax advice. Actual requirements or tax liabilities may differ based on your precise circumstances (e.g. HECS/HELP debts, offsets, specific bank fee structures).
            </div>
        </div>
    );
};

export default AdvancedCalculator;
