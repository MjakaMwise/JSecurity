import { getServerAddress } from "@/lib/server";
import { site } from "@/content/site";

export interface ContactMessage {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
}

export interface ContactWay {
  /** How the visitor reads it, for example the phone number as it was written. */
  label: string;
  href: string;
}

/** How the contact form hands over a message. `null` means there is no form. */
export type FormMode = "service" | "whatsapp" | "email" | null;

/** "refused": the service said no. "busy": it takes no more messages just now. "no-answer": we cannot know whether the message arrived. */
export type SendResult = "sent" | "refused" | "busy" | "no-answer";

/**
 * Turns a phone number as people write it into the digits that wa.me and tel: links need.
 * "07XX XXX XXX" and "+254 7XX XXX XXX" both become "2547XXXXXXXX".
 * Returns "" when it cannot be a complete phone number.
 */
export const toInternationalDigits = (written: string): string => {
  const number = written.replace("(0)", "").trim();
  let digits = number.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `254${digits.slice(1)}`;
  else if (!number.startsWith("+") && /^[17]\d{8}$/.test(digits)) digits = `254${digits}`;

  const isShortKenyanMobile = /^254[17]/.test(digits) && digits.length !== 12;
  return /^[1-9]\d{7,14}$/.test(digits) && !isShortKenyanMobile ? digits : "";
};

export const isEmailAddress = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** The ways to reach the company that are filled in and usable. */
export const getContactWays = (settings: { phone: string; whatsapp: string; email: string } = site) => {
  const phone = toInternationalDigits(settings.phone);
  const whatsapp = toInternationalDigits(settings.whatsapp);
  const way = (label: string, href: string): ContactWay => ({ label: label.trim(), href });
  return {
    phone: phone ? way(settings.phone, `tel:+${phone}`) : null,
    whatsapp: whatsapp ? way(settings.whatsapp, `https://wa.me/${whatsapp}`) : null,
    email: isEmailAddress(settings.email) ? way(settings.email, `mailto:${settings.email.trim()}`) : null,
  };
};

const getFormService = (): string => (import.meta.env.VITE_FORM_ENDPOINT ?? "").trim();

/** Where the form sends the message as JSON: a form service, or our own server. See README. */
export const getFormEndpoint = (): string => {
  const server = getServerAddress();
  return getFormService() || (server && `${server}/public/messages`);
};

/** True when messages are stored on our own server and read in the admin area. */
export const usesOwnServer = (): boolean => getFormService() === "" && getServerAddress() !== "";

export const getFormMode = (): FormMode => {
  const ways = getContactWays();
  if (getFormEndpoint()) return "service";
  if (ways.whatsapp) return "whatsapp";
  if (ways.email) return "email";
  return null;
};

/** False as long as nobody can reach the company through this website. */
export const canBeReached = (): boolean => getFormMode() !== null || getContactWays().phone !== null;

const SUBJECT = "Request for a free security assessment";

export const composeMessage = (form: ContactMessage): string =>
  [
    `Hello JSecurity, I would like to request a free security assessment.`,
    "",
    `Name: ${form.name}`,
    ...(form.company ? [`Company: ${form.company}`] : []),
    ...(form.phone ? [`Phone: ${form.phone}`] : []),
    ...(form.email ? [`Email: ${form.email}`] : []),
    "",
    form.message,
  ].join("\n");

/** Link that opens WhatsApp or the visitor's email app with the message already written. */
export const messageLink = (mode: "whatsapp" | "email", form: ContactMessage): string => {
  const ways = getContactWays();
  const text = composeMessage(form);
  if (mode === "whatsapp") return `${ways.whatsapp?.href}?text=${encodeURIComponent(text)}`;
  const body = encodeURIComponent(text.replace(/\n/g, "\r\n"));
  return `${ways.email?.href}?subject=${encodeURIComponent(SUBJECT)}&body=${body}`;
};

/** Some services answer with a good status although they did not take the message. */
const saysNo = (answer: Record<string, unknown> | null): boolean =>
  [answer?.success, answer?.ok].some((value) => String(value) === "false") ||
  [answer?.error, answer?.errors].some((value) => (Array.isArray(value) ? value.length > 0 : Boolean(value)));

/**
 * Posts the message as JSON to a form service. Only a clear yes counts as "sent".
 * Parameters in the address, such as an access key, are repeated in the JSON,
 * because some services expect them there.
 */
export const sendToFormService = async (
  endpoint: string,
  form: ContactMessage,
  timeout = 20_000,
): Promise<SendResult> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const parameters = Object.fromEntries(new URL(endpoint, window.location.href).searchParams);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...parameters, subject: SUBJECT, ...form }),
      signal: controller.signal,
    });
    const body = await response.text();
    if (response.status === 429) return "busy";
    if (!response.ok) return "refused";
    // A web page is not the answer of a form service: the address is wrong.
    if (response.headers.get("content-type")?.includes("text/html")) return "refused";
    try {
      return saysNo(JSON.parse(body)) ? "refused" : "sent";
    } catch {
      return "sent"; // a good status with an empty or plain text answer
    }
  } catch {
    return "no-answer";
  } finally {
    clearTimeout(timer);
  }
};
