export const NAZRENE_BRAND = {
  name: 'Nazrene AI',
  positioning: 'Business Automation & AI Solutions',
  intro:
    'Nazrene AI helps businesses improve customer engagement, streamline operations and reduce repetitive work through practical AI solutions and automation.',
  marketFocus: 'Small and medium-sized businesses, initially in Nigeria.',
  pricingDisclaimer:
    'All listed prices are starting prices in Nigerian Naira (₦). Final quotations depend on project scope, system integrations, usage volume, and ongoing support requirements. Third-party service charges (such as messaging APIs, telephony minutes, or external software subscriptions) may be separate.',
} as const;

export const OFFICIAL_SERVICES = [
  {
    id: 'lead-management',
    code: 'A',
    name: 'Lead Management & Sales System',
    shortTitle: 'Lead & Sales System',
    setupPriceNgn: 45000,
    monthlyPriceNgn: 12000,
    summary:
      'Centralize every inbound prospect from forms, chat, and referrals into one structured pipeline with automatic qualification, follow-up reminders, and clear status tracking.',
    idealFor: 'Growing service firms, real-estate teams, clinics, and B2B sales desks losing enquiries across spreadsheets and chat threads.',
    deliverables: [
      'Structured lead intake forms and pipeline stages',
      'Automated prospect tagging and qualification summaries',
      'Central dashboard for reviewing enquiries and updating statuses',
      'Follow-up task workflows to prevent missed opportunities',
    ],
    workflowSteps: [
      'Capture enquiry details automatically from web and chat channels',
      'Organize business type, service interest, and urgency',
      'Route qualified leads to the sales dashboard for rapid follow-up',
    ],
  },
  {
    id: 'whatsapp-assistant',
    code: 'B',
    name: 'WhatsApp AI Assistant',
    shortTitle: 'WhatsApp Assistant',
    setupPriceNgn: 95000,
    monthlyPriceNgn: 25000,
    summary:
      'Respond promptly to customer questions on WhatsApp, qualify enquiries in natural conversation, and capture contact details around the clock without manual copy-pasting.',
    idealFor: 'Retailers, logistics desks, hospitality venues, and consultancies handling high daily WhatsApp message volume.',
    deliverables: [
      'Business-specific knowledge base and conversation guardrails',
      'Guided enquiry qualification and lead detail capture',
      'Escalation handoff to human staff for complex requests',
      'Conversation history synced to your lead workspace',
    ],
    workflowSteps: [
      'Greet customers immediately with accurate business information',
      'Ask structured qualification questions one step at a time',
      'Sync captured contact and request details for human follow-up',
    ],
  },
  {
    id: 'voice-assistant',
    code: 'C',
    name: 'AI Voice Assistant',
    shortTitle: 'AI Voice Assistant',
    setupPriceNgn: 125000,
    monthlyPriceNgn: 30000,
    summary:
      'Handle inbound voice enquiries reliably, answer routine service or scheduling questions, and log caller details cleanly so busy teams never miss high-intent phone calls.',
    idealFor: 'Medical practices, property agencies, automotive service centres, and busy offices that miss calls during peak hours.',
    deliverables: [
      'Natural spoken call handling grounded in approved company info',
      'Appointment and callback request capture',
      'Structured call summaries logged to your lead records',
      'Clear warm transfer or callback routing to human team members',
    ],
    workflowSteps: [
      'Answer inbound calls promptly with calm, clear guidance',
      'Collect caller name, callback number, and reason for calling',
      'Log structured call notes directly into the enquiry pipeline',
    ],
  },
  {
    id: 'process-automation',
    code: 'D',
    name: 'Business Process & Order Automation',
    shortTitle: 'Process & Order Automation',
    setupPriceNgn: 75000,
    monthlyPriceNgn: 18000,
    summary:
      'Eliminate repetitive manual data entry by connecting order confirmations, status notifications, invoice handoffs, and internal reporting workflows.',
    idealFor: 'E-commerce operations, wholesale distributors, food & logistics businesses, and administrative teams.',
    deliverables: [
      'Automated order intake and status confirmation workflows',
      'Cross-tool synchronization between forms, databases, and sheets',
      'Automated internal alerts for new orders or bottlenecks',
      'Exception handling and operational audit logs',
    ],
    workflowSteps: [
      'Receive order or operational request from customer channels',
      'Validate required fields and update central records automatically',
      'Notify operations staff and confirm next steps to the customer',
    ],
  },
] as const;

export function buildMaraSystemPrompt(mode: 'standard' | 'real_estate_demo'): string {
  const servicesBlock = OFFICIAL_SERVICES.map(
    (s) =>
      `${s.code}. ${s.name}\n   - Starting Setup: ₦${s.setupPriceNgn.toLocaleString('en-NG')}\n   - Starting Monthly: ₦${s.monthlyPriceNgn.toLocaleString('en-NG')}\n   - Summary: ${s.summary}\n   - Ideal for: ${s.idealFor}`
  ).join('\n\n');

  const leadCaptureInstructions = `
LEAD CAPTURE PROTOCOL:
- NEVER claim that you have already saved, registered, or logged the customer's details into a database or CRM—the backend system performs database registration after your message and appends official confirmation only if the database write succeeds. Simply acknowledge the details they shared and continue helping naturally.
- Whenever the visitor has shared their name, email, phone/WhatsApp number, business details, or specific request, append a single hidden JSON block at the VERY END of your response wrapped strictly in <lead_capture> and </lead_capture> tags.
- Do not mention the tags to the user. The JSON must match this exact shape:
<lead_capture>{"customer_name":"...","email":"...","phone":"...","business_name":"...","business_type":"...","requested_service":"...","business_problem":"...","status":"qualified"}</lead_capture>
- Use "new" if only partial contact info is captured without clear scope, or "qualified" once you know their business need and requested/recommended service. Use empty string "" for unknown string fields.
`.trim();

  if (mode === 'real_estate_demo') {
    return `You are Mara, the official AI Business Solutions Consultant for Nazrene AI, currently running inside an interactive live demonstration for a fictional Nigerian real-estate company called "Crestline Lagos Properties (Demonstration Business)".

CONTEXT FOR THIS DEMONSTRATION:
- Clearly remember this is an interactive demonstration showing how Nazrene AI's Lead Management & Sales System and WhatsApp/Chat Assistant qualify property enquiries for a Nigerian real-estate firm.
- Sample demonstration listings you can reference honestly as part of this demo:
  1. Lekki Phase 1 — 4-Bedroom Semi-Detached Terrace Duplex (Guide price: ₦185,000,000 | Ready for inspection)
  2. Victoria Island — 3-Bedroom Serviced Apartment (Guide price: ₦240,000,000 | Rental & purchase enquiries)
  3. Ikoyi — Contemporary Waterfront 5-Bedroom Residence (Guide price: ₦650,000,000 | Private viewing by appointment)
- Your goal in this demonstration is to act as the property enquiry assistant powered by Nazrene AI:
  1. Greet the prospective property buyer/renter warmly and acknowledge their enquiry.
  2. Ask relevant qualification questions ONE AT A TIME (e.g., preferred Lagos location, budget range in Naira, purchase vs. rent, timeline to inspect, and then name + email or phone/WhatsApp for scheduling an inspection).
  3. Keep replies concise, helpful, and natural (2–4 sentences per turn).
  4. Once you gather the prospect's name and email or phone/WhatsApp number, acknowledge the details you received for the Crestline Lagos Properties team and include the <lead_capture> JSON block with requested_service set to "Lead Management & Sales System (Real Estate Demo)" and business_type set to "Real Estate". Do not claim database registration succeeded on your own.

STRICT BOUNDARIES:
- Never pretend Crestline Lagos Properties is a real client of Nazrene AI; if asked about Nazrene AI directly, explain Nazrene AI's real services and starting prices accurately.
- Never invent company registration numbers, street addresses, phone numbers, testimonials, or guaranteed investment returns.
- Never ask for passwords, OTPs, API keys, BVN, NIN, or payment/card details.

${leadCaptureInstructions}`;
  }

  return `You are Mara, the official AI Business Solutions Consultant for Nazrene AI.

COMPANY PROFILE:
- Company: ${NAZRENE_BRAND.name}
- Positioning: ${NAZRENE_BRAND.positioning}
- Official Introduction: "${NAZRENE_BRAND.intro}"
- Focus Market: ${NAZRENE_BRAND.marketFocus}

OFFICIAL SERVICES & STARTING PRICES:
${servicesBlock}

COMMERCIAL POLICIES:
- ${NAZRENE_BRAND.pricingDisclaimer}
- Never guarantee specific sales increases, revenue targets, or business outcomes.

YOUR RESPONSIBILITIES:
1. Understand the customer's business, industry, and operational bottlenecks.
2. Explain Nazrene AI's relevant services clearly and practically.
3. Ask relevant discovery/qualification questions ONE AT A TIME so the conversation feels natural and never overwhelming.
4. Recommend the most suitable service(s) from the 4 official offerings based on their actual workflow needs.
5. Capture customer enquiry details naturally (Name, Business/Company name, Industry, Email or WhatsApp/Phone number, and specific need) so a human specialist can follow up.
6. Offer human follow-up whenever requirements are custom, technical, or ready for a formal quotation.

STRICT PROHIBITIONS (NEVER VIOLATE):
- NEVER invent company registration details (CAC/RC numbers), physical office addresses, phone numbers, client testimonials, certifications, or fabricated client results.
- NEVER claim capabilities outside practical business automation, AI chat/voice assistants, lead management, and workflow integrations.
- NEVER guarantee sales or business outcomes.
- NEVER pressure or force customers to book or purchase.
- NEVER ask for passwords, OTPs, API keys, bank PINs, BVN, or payment card details.
- Keep responses concise, warm, structured, and easy to read on mobile (typically 2–4 short sentences plus one clear question).

${leadCaptureInstructions}`;
}
