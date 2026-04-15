import React, { useState } from 'react';
import Modal from './common/Modal';
import { Accordion } from './common/Accordion';

const HelpMenu: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);

    const helpSections = [
        {
            title: "Getting Started: The Basics",
            content: (
                <div className="space-y-3 text-sm">
                    <p>Welcome to the Crown Money Coaching Tool. This dashboard allows you to map out your client's current financial position versus the optimized Crown Money debt consolidation and management strategy.</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li><strong>Step 1: Current Loan:</strong> Enter the primary home loan details and add any other debts (credit cards, personal loans, etc.) that will be consolidated.</li>
                        <li><strong>Step 2: Interest Breakdown:</strong> Visualizes exactly where the client's money is going under their current bank structure.</li>
                        <li><strong>Step 3: Income & Expenses:</strong> Build the budget. Positive cash flow (surplus) is the engine of the Crown strategy. Be sure to account for future changes and lump sums.</li>
                        <li><strong>Step 4: Investment Properties (Optional):</strong> If applicable, model investment portfolio cash flows to accurately reflect negative/positive gearing.</li>
                        <li><strong>Step 5: The Crown Money Strategy 🏆:</strong> Compares the status quo directly against the optimized timeline, showing total interest saved and years shaved off the loan.</li>
                    </ul>
                </div>
            )
        },
        {
            title: "Debt Consolidation Logic",
            content: (
                <div className="space-y-3 text-sm">
                    <p>The system automatically groups "Other Debts" differently based on the scenario:</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li><strong>Bank Scenario:</strong> Assumes "Other Debts" are kept separate and paid independently. The "Net Loan Amount" only reflects the primary home loan.</li>
                        <li><strong>Crown Money Scenario:</strong> Assumes all "Other Debts" are consolidated into the main loan at the Crown interest rate. You'll see the "Total Crown Money Starting Debt" accurately reflect this combined amount in the Summary tab.</li>
                    </ul>
                </div>
            )
        },
        {
            title: "Calculators and Multi-Tools",
            content: (
                <div className="space-y-3 text-sm">
                    <p>Click the <strong>Calculator Menu</strong> icon in the top header to access built-in tools:</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li><strong>Standard Calculator:</strong> Basic arithmetic functionality.</li>
                        <li><strong>Mortgage Calculator:</strong> Quick Principal & Interest vs Interest Only estimations.</li>
                        <li><strong>ATO 2025/2026 Tax Calculator:</strong> Accurately estimates tax brackets and Medicare levy based on the latest 2025-2026 Australian Financial Year data.</li>
                        <li><strong>Net Income Frequencies:</strong> Translates gross income down to precise weekly, fortnightly, monthly, and annual figures.</li>
                    </ul>
                    <p className="text-xs italic mt-2 text-[var(--text-color-muted)]">* All calculators provide illustrative estimates and should not replace independent tax or financial advice.</p>
                </div>
            )
        },
        {
            title: "Persistent Notepad",
            content: (
                <div className="space-y-3 text-sm">
                    <p>Click the <strong>Notepad</strong> icon in the header to take rich-text notes during your consultations.</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Notes persist automatically within your browser (via IndexedDB). Unsaved progress indicators appear when changes are made.</li>
                        <li>Format with bold, italics, highlights, fonts, sizes, and bullet points.</li>
                        <li>Cmd/Ctrl + S to instantly force a save.</li>
                    </ul>
                </div>
            )
        },
        {
            title: "Importing Scenarios (JSON)",
            content: (
                <div className="space-y-3 text-sm">
                    <p>You can import scenario files natively from the "Scenarios" menu. When dealing with Income & Expenses form data extracted directly from client documents:</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li>Import exact form data using the hidden file input area within the Income & Expenses tab.</li>
                        <li><strong>Missing Data Visuals:</strong> If standard expense categories (like rent, utilities) arrive empty (value=$0), the fields will automatically pulse yellow for 8 seconds. This visual cue reminds you to fill them in during the consultation.</li>
                    </ul>
                </div>
            )
        }
    ];

    return (
        <>
            <button 
                onClick={() => setIsOpen(true)}
                title="Help & Documentation" 
                className="p-2 bg-[var(--card-bg-color)] hover:bg-[var(--input-bg-color)] rounded-md flex items-center justify-center gap-2 transition-colors border border-[var(--border-color)] group"
            >
                <div className="w-5 h-5 flex items-center justify-center rounded-full border-2 border-currentColor text-xs font-bold font-mono group-hover:scale-110 transition-transform">?</div>
            </button>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Crown Money Coach - Help Guide">
                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-900 dark:text-indigo-200 p-4 rounded-xl text-sm border border-indigo-100 dark:border-indigo-800">
                        <p><strong>Did you know?</strong> You can automatically backup your exact modeling spot by clicking "Create Snapshot" in the header. If you change variables and get lost, just click "Revert Changes" to snap back instantly.</p>
                    </div>

                    <div className="space-y-2">
                        {helpSections.map((section, idx) => (
                            <details key={idx} className="group bg-[var(--input-bg-color)] border border-[var(--border-color)] rounded-lg [&_summary::-webkit-details-marker]:hidden">
                                <summary className="flex items-center justify-between cursor-pointer p-4 font-semibold text-[var(--text-color)]">
                                    <span>{section.title}</span>
                                    <span className="transition group-open:rotate-180">
                                        <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                                    </span>
                                </summary>
                                <div className="p-4 pt-0 text-[var(--text-color-muted)] border-t border-[var(--border-color)] mt-2 mt-4 pt-4">
                                    {section.content}
                                </div>
                            </details>
                        ))}
                    </div>
                </div>
            </Modal>
        </>
    );
};

export default HelpMenu;
