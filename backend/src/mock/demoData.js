const mockConversation = [
  {
    speaker: "customer",
    language: "hi",
    text: "मुझे होम लोन चाहिए, क्या ईएमआई कम हो सकती है?"
  },
  {
    speaker: "staff",
    language: "en",
    text: "We can check options. Please share your monthly income and preferred tenure."
  }
];

const workflowTemplates = {
  Loan_Inquiry: [
    "Collect basic requirement (amount, purpose, tenure)",
    "Verify KYC availability",
    "Explain EMI and interest options",
    "Share document checklist",
    "Schedule application submission"
  ],
  Account_Opening: [
    "Confirm account type",
    "Collect KYC documents",
    "Fill form and nominee details",
    "Explain minimum balance and charges",
    "Activate account and debit card"
  ],
  KYC: [
    "Collect identity proof",
    "Collect address proof",
    "Verify PAN/Aadhaar and photo",
    "Submit for branch approval"
  ],
  Complaint: [
    "Capture complaint category",
    "Verify customer details",
    "Provide ticket number",
    "Share ETA for resolution"
  ],
  General_Query: [
    "Understand customer question",
    "Provide policy-compliant answer",
    "Offer branch help if needed"
  ]
};

module.exports = {
  mockConversation,
  workflowTemplates
};
