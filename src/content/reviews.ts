/**
 * Client reviews and ratings.
 *
 * Nothing in this file is shown on the website while `confirmed` is false.
 * Set it to true for a review only when that client exists, wrote these words and
 * agreed to see them published. Set it to true for a rating only when everybody
 * can check it on that platform.
 */
export interface ClientReview {
  confirmed: boolean;
  featured?: boolean;
  name: string;
  role: string;
  quote: string;
  rating: number;
  service: string;
  date: string;
}

export const reviews: ClientReview[] = [
  { confirmed: false, featured: true, name: "Catherine Maina", role: "CEO, Heritage Trust Bank", date: "", rating: 5, service: "Physical Security", quote: "JSecurity transformed our entire security posture. Their integrated approach — physical guards, cybersecurity, and CCTV — eliminated the chaos of managing multiple vendors. Our branches are safer, our data is protected, and we have a single point of accountability." },
  { confirmed: false, featured: true, name: "Dr. Erik Johansson", role: "IT Director, Nordic Aid Foundation", date: "", rating: 5, service: "Cybersecurity", quote: "Working across East Africa, we needed a security partner who understands both digital threats and on-ground realities. JSecurity's team secured our Nairobi office, hardened our networks, and their 24/7 monitoring gives our global team peace of mind." },
  { confirmed: false, name: "John Kamau", role: "Operations Manager, KCB Branch", date: "Feb 2025", rating: 5, service: "Physical Security", quote: "Outstanding physical security services. Guards are professional, well-trained, and proactive. Incident response has been flawless." },
  { confirmed: false, name: "Dr. Lucy Ndegwa", role: "Administrator, Aga Khan Hospital", date: "Jan 2025", rating: 5, service: "CCTV", quote: "Their CCTV installation and monitoring transformed our hospital security. The AI-powered analytics catch things our old system missed entirely." },
  { confirmed: false, name: "Peter Macharia", role: "Principal, Brookhouse School", date: "Jan 2025", rating: 5, service: "Physical Security", quote: "Student safety is paramount. JSecurity's comprehensive campus security solution gives parents and staff complete confidence." },
  { confirmed: false, name: "Angela Osei", role: "CTO, Safaricom Dealer Network", date: "Dec 2024", rating: 4, service: "Cybersecurity", quote: "Solid cybersecurity audit and implementation. They identified vulnerabilities we didn't know existed and fixed them methodically." },
  { confirmed: false, name: "Hassan Ali", role: "Estate Manager, Runda Gardens", date: "Dec 2024", rating: 5, service: "Physical Security", quote: "Residential security done right. Patrols are consistent, access control is tight, and the monthly reports are incredibly detailed." },
  { confirmed: false, name: "Jane Wanjiku", role: "Country Director, USAID Partner", date: "Nov 2024", rating: 5, service: "Executive Protection", quote: "Executive protection for our visiting delegates was impeccable. Discreet, professional, and perfectly coordinated." },
  { confirmed: false, name: "Michael Otieno", role: "IT Manager, Equity Bank", date: "Nov 2024", rating: 5, service: "Cybersecurity", quote: "Their network security assessment revealed critical gaps. Post-implementation, we've had zero incidents in 8 months." },
  { confirmed: false, name: "Rebecca Chebet", role: "Mall Manager, Garden City", date: "Oct 2024", rating: 5, service: "CCTV", quote: "Managing security for a large mall is complex. JSecurity simplified everything with their integrated guard + CCTV approach." },
  { confirmed: false, name: "David Mwangi", role: "CFO, East African Breweries", date: "Oct 2024", rating: 5, service: "Executive Protection", quote: "Executive protection during our regional conferences has been exceptional. Highly recommend for corporate events." },
];

/** All platforms together. */
export const ratingSummary = {
  confirmed: false,
  average: 4.9,
  count: "247+",
  breakdown: [
    { stars: 5, pct: 89 },
    { stars: 4, pct: 8 },
    { stars: 3, pct: 2 },
    { stars: 2, pct: 1 },
    { stars: 1, pct: 0 },
  ],
};

/** The links to these platforms are in site.ts. */
export const platforms = [
  { confirmed: false, name: "Google", rating: 4.9, reviews: 189, desc: "Our highest-volume review platform" },
  { confirmed: false, name: "Facebook", rating: 4.8, reviews: 34, desc: "Community reviews and recommendations" },
  { confirmed: false, name: "Clutch", rating: 5.0, reviews: 12, desc: "Verified B2B security reviews" },
  { confirmed: false, name: "Trustpilot", rating: 4.7, reviews: 12, desc: "Independent consumer trust ratings" },
] as { confirmed: boolean; name: keyof typeof import("./site").site.reviewLinks; rating: number; reviews: number; desc: string }[];
