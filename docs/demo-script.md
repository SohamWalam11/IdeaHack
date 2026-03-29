# Demo Script (3-4 Minutes)

## Pitch Opening (20s)
- Branches lose trust when language and banking jargon block understanding.
- This assistant gives real-time translation, banking-aware intent detection, and guided staff actions.

## Live Flow (2.5 min)
1. Select Customer language as Hindi and Staff language as English.
2. Click Simulate Voice Input with: "मुझे होम लोन चाहिए, EMI कम चाहिए".
3. Show translated line in English.
4. Show detected intent: Loan_Inquiry + emotion + extracted entities.
5. Show AI suggestions and process navigator steps.
6. Show translated staff response back to Hindi.
7. Move to summary screen and generate bilingual summary.

## Winning Highlights (40s)
- Domain terms preserved (KYC, EMI, FD)
- Emotion-aware behavior tip
- Explain Like I am 10 card for confusion moments
- Sensitive data masking for Aadhaar/PAN
- Offline fallback behavior using cached translations

## Sample Conversation
- Customer (Hindi): "मुझे 15 लाख का होम लोन चाहिए, EMI कितनी बनेगी?"
- System (English): "I need a home loan of 15 lakh, what will be the EMI?"
- Staff (English): "Please share monthly income and preferred tenure so I can calculate EMI options."
- System (Hindi): "कृपया अपनी मासिक आय और पसंदीदा अवधि बताइए ताकि EMI विकल्प बताए जा सकें।"

## Edge Cases to Show
- Unclear speech: Ask follow-up question instead of guessing.
- Angry tone: Behavior tip suggests calm and acknowledgment.
- API down/no internet: Fallback translation and cached response.
- Sensitive values in transcript: Aadhaar-like numbers masked.
