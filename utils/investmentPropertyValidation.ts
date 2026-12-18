import { Frequency, InvestmentProperty } from '../types';

export type InvestmentPropertyIssueReason = 'empty' | 'legacy_dummy' | 'missing_repayment';

export interface InvestmentPropertyIssue {
  propertyId: number;
  index: number;
  label: string;
  reason: InvestmentPropertyIssueReason;
  message: string;
}

export const createEmptyInvestmentProperty = (): InvestmentProperty => {
  const today = new Date().toISOString().split('T')[0];

  return {
    id: Date.now(),
    address: 'New Property',
    propertyValue: 0,
    loanAmount: 0,
    offsetBalance: 0,
    loanType: 'IO',
    interestRate: 6.5,
    loanTerm: 30,
    loanStartDate: today,
    repayment: 0,
    repaymentFrequency: 'monthly' as Frequency,
    interestOnlyTerm: 5,
    rentalIncome: 0,
    rentalIncomeFrequency: 'weekly',
    isFuture: false,
    purchaseDate: today,
    rentalGrowthRate: 3.5,
    crownSettings: {
      loanType: 'IO',
      repayment: 0,
      interestOnlyTerm: 30,
      interestRate: 6.5,
      repaymentFrequency: 'monthly',
    },
    expenses: [
      { id: 1, name: 'Rates', amount: 0, frequency: 'quarterly' },
      { id: 2, name: 'Body Corp / Strata', amount: 0, frequency: 'quarterly' },
      { id: 3, name: 'Insurance', amount: 0, frequency: 'annually' },
      { id: 4, name: 'Real Estate Fees', amount: 0, frequency: 'monthly' },
      { id: 5, name: 'Maintenance Expense', amount: 0, frequency: 'annually' },
    ],
  };
};

/**
 * Returns true when an investment property has all-zero financial values
 * (value, loan, offset, repayment, rent, and expenses).
 */
export const isEmptyInvestmentProperty = (prop: InvestmentProperty): boolean => {
  const hasValue = (prop.propertyValue || 0) > 0;
  const hasLoan = (prop.loanAmount || 0) > 0;
  const hasOffset = (prop.offsetBalance || 0) > 0;
  const hasRepayment = (prop.repayment || 0) > 0;
  const hasRent = (prop.rentalIncome || 0) > 0;
  const hasExpenses = (prop.expenses || []).some(exp => (exp.amount || 0) > 0);

  return !hasValue && !hasLoan && !hasOffset && !hasRepayment && !hasRent && !hasExpenses;
};

/**
 * Detects the legacy pre-filled example property ($500k value, $400k IO loan @ 6.5%,
 * $2,167/mo repayment, $500/wk rent) that may persist in localStorage or saved templates.
 */
export const isLegacyDummyInvestmentProperty = (prop: InvestmentProperty): boolean => {
  const trimmedAddress = (prop.address || '').trim();
  const matchesCoreDefaults =
    trimmedAddress === 'New Property' &&
    prop.propertyValue === 500000 &&
    prop.loanAmount === 400000 &&
    prop.interestRate === 6.5 &&
    prop.rentalIncome === 500 &&
    prop.rentalIncomeFrequency === 'weekly' &&
    prop.repayment === 2167 &&
    prop.repaymentFrequency === 'monthly';

  return matchesCoreDefaults;
};

/**
 * Detects a half-entered property where a loan amount was provided
 * but current repayments are still $0.
 */
export const isMissingRepaymentInvestmentProperty = (prop: InvestmentProperty): boolean => {
  const netLoan = Math.max(0, (prop.loanAmount || 0) - (prop.offsetBalance || 0));
  return netLoan > 0 && (prop.repayment || 0) <= 0;
};

/**
 * Filters out untouched/empty investment properties so they do not affect
 * cashflow, debt payoff timelines, charts, or summaries.
 */
export const getActiveInvestmentProperties = (
  properties?: InvestmentProperty[]
): InvestmentProperty[] => {
  return (properties || []).filter(prop => !isEmptyInvestmentProperty(prop));
};

/**
 * Returns user-facing validation warnings for any untouched, legacy-dummy,
 * or half-entered investment properties.
 */
export const getInvestmentPropertyIssues = (
  properties?: InvestmentProperty[]
): InvestmentPropertyIssue[] => {
  const issues: InvestmentPropertyIssue[] = [];

  (properties || []).forEach((prop, idx) => {
    const index = idx + 1;
    const rawAddress = (prop.address || '').trim();
    const label =
      rawAddress && rawAddress !== 'New Property'
        ? `Investment property ${index} (${rawAddress})`
        : `Investment property ${index}`;

    if (isEmptyInvestmentProperty(prop)) {
      issues.push({
        propertyId: prop.id,
        index,
        label,
        reason: 'empty',
        message: `${label} hasn't been filled in — complete or remove it.`,
      });
    } else if (isLegacyDummyInvestmentProperty(prop)) {
      issues.push({
        propertyId: prop.id,
        index,
        label,
        reason: 'legacy_dummy',
        message: `${label} still has the old example figures ($500k value, $400k loan, $500/wk rent) — verify, update, or remove it.`,
      });
    } else if (isMissingRepaymentInvestmentProperty(prop)) {
      issues.push({
        propertyId: prop.id,
        index,
        label,
        reason: 'missing_repayment',
        message: `${label} has a loan amount entered but $0 current repayment — enter or recalculate repayments.`,
      });
    }
  });

  return issues;
};
