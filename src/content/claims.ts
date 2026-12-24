/**
 * Numbers, licences and promises that the company has to stand behind.
 *
 * Nothing in this file is shown on the website while `confirmed` is false.
 * Set it to true only when the company has confirmed the claim and can prove it.
 * The pages are complete without these claims.
 */
export const claims = {
  marketLeader: {
    confirmed: false,
    badge: "Kenya's Integrated Security Leader",
  },
  clients: {
    confirmed: false,
    stat: { value: "500+", label: "Clients Protected" },
  },
  responseTime: {
    confirmed: false,
    stat: { value: "15 MIN", label: "Avg Response Time" },
    service: {
      description: "Rapid deployment teams with guaranteed 15-minute response across Nairobi.",
      tag: "15-Min Response",
    },
    reason: {
      title: "Proven 15-Minute Response SLA",
      desc: "Industry-leading response time backed by strategically positioned rapid units.",
    },
  },
  roundTheClock: {
    confirmed: false,
    stat: { value: "24/7", label: "Monitoring & Support" },
    tag: "24/7 Monitoring",
    contact: "Emergency requests are handled 24/7.",
  },
  experience: {
    confirmed: false,
    stat: { value: "12", label: "Years of Excellence" },
  },
  licence: {
    confirmed: false,
    footer: "PSRA Licensed.",
    reason: {
      title: "Certified & Vetted Personnel",
      desc: "PSRA-licensed, DCI-cleared professionals with ongoing training requirements.",
    },
  },
  compliance: {
    confirmed: false,
    reason: {
      title: "Regulatory Compliance Built-In",
      desc: "Kenya Data Protection Act, PSRA, ISO 27001 — compliance is our baseline.",
    },
  },
  replyTime: {
    confirmed: false,
    contact: "Assessment requests receive a response within 2 hours during business hours.",
  },
  /** The people named as authors in src/lib/blogData.ts. Until then the articles are signed "JSecurity". */
  articleAuthors: {
    confirmed: false,
  },
};
