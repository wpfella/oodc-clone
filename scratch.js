const loanTerm = 30;
const ioMonths = 0;
const interestRate = 6.5;
let balance = 600000;
let totalInterest = 0;
const monthlyRate = interestRate / 100 / 12;
const MAX_MONTHS = 1200;
const currentOffsetBalance = 0;
const strategy = 'crown';
let currentMonthlyRepayment = 7090;

for (let month = 1; month <= MAX_MONTHS; month++) {
    const effectiveOffset = Math.min(balance, currentOffsetBalance);
    const interestPaid = (balance - effectiveOffset) * monthlyRate;
    let totalPayment = currentMonthlyRepayment;

    if (strategy === 'crown') {
        totalPayment = Math.max(0, currentMonthlyRepayment);
    }

    let principalPaid = Math.min(balance, totalPayment - interestPaid);
    
    balance -= principalPaid;
    totalInterest += interestPaid;

    if (balance <= currentOffsetBalance + 0.01) {
        console.log(`Paid off in ${month / 12} years`);
        break;
    }
    if (balance > 600000 * 10) {
        console.log("Infinity hit");
        break;
    }
}
