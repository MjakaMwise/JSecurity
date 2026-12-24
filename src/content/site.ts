/**
 * The company's own details. This is the one place to fill them in.
 *
 * Leave a value empty ("") as long as it is not known. The website then hides it.
 * Run `npm test` after a change: it checks the numbers and addresses.
 */
export const site = {
  name: "JSecurity Ltd",
  location: "Nairobi, Kenya",

  /**
   * The one public address of this website, without a slash at the end.
   * Search engines get it as the main address of every page (canonical link),
   * and shared links use it for their preview picture.
   */
  url: "https://j-security.vercel.app",

  /** Number people can call, written the way visitors should read it: "+254 7XX XXX XXX". */
  phone: "",

  /** WhatsApp number. It can be the same as the phone number. */
  whatsapp: "",

  /** Email address. Somebody has to read it, and its domain has to exist. */
  email: "",

  /** Page of a newsletter service where people can sign up. */
  newsletterUrl: "",

  /** Pages where clients can leave a review. */
  reviewLinks: {
    Google: "",
    Facebook: "",
    Clutch: "",
    Trustpilot: "",
  },
};
