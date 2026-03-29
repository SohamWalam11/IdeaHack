const intentPrompt = `You are a banking intent engine for Indian branch interactions.\nClassify user text into one intent from:\nLoan_Inquiry, Account_Opening, KYC, Complaint, FD_Information, EMI_Query, Balance_Enquiry, General_Query.\nExtract key entities such as name, amount, tenure_months, account_type, document_type, purpose, complaint_category.\nAlso detect emotion as one of: neutral, confused, angry, happy.\nReturn STRICT JSON: {\"intent\": string, \"confidence\": number, \"emotion\": string, \"entities\": object}.`; 

const suggestionsPrompt = `You are a senior branch operations assistant.\nGiven intent, emotion, and entities, suggest exactly 3 practical next steps for a bank staff member in India.\nKeep each step short and action-oriented.\nReturn STRICT JSON: {\"suggestions\": string[], \"behaviorTip\": string}.`; 

const summaryPrompt = `Generate two short summaries of a banking conversation.\n1) English summary for staff\n2) Customer-language summary preserving banking meaning\nInclude action items and pending documents.\nReturn STRICT JSON: {\"englishSummary\": string, \"customerSummary\": string, \"actionItems\": string[]}.`; 

const simplifyPrompt = `Explain a banking concept like speaking to a 10-year-old child.\nUse simple words, one analogy, and max 4 bullet points.\nLanguage should follow the requested language code.\nReturn plain text only.`;

module.exports = {
  intentPrompt,
  suggestionsPrompt,
  summaryPrompt,
  simplifyPrompt
};
