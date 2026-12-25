import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Building, Copy, Mail, MapPin, MessageCircle, MessageSquare, Phone, Send, User } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { claims } from "@/content/claims";
import { site } from "@/content/site";
import {
  canBeReached,
  composeMessage,
  getContactWays,
  getFormEndpoint,
  getFormMode,
  messageLink,
  sendToFormService,
} from "@/lib/contact";
import type { ContactMessage, FormMode, SendResult } from "@/lib/contact";
import { z } from "zod";

const contactSchema = (mode: FormMode) =>
  z.object({
    name: z.string().trim().min(1, "Please enter your name").max(100, "Please use a shorter name"),
    // WhatsApp and email show us where to answer. A form service does not, so it needs an address.
    email: z
      .string()
      .trim()
      .max(255, "Please use a shorter email address")
      .refine((value) => value !== "" || mode !== "service", "Please enter your email address, so we can answer you")
      .refine((value) => value === "" || z.string().email().safeParse(value).success, "Please check the email address"),
    phone: z
      .string()
      .trim()
      .max(30, "Please check the phone number")
      .refine((value) => value === "" || value.replace(/\D/g, "").length >= 7, "Please check the phone number"),
    company: z.string().trim().max(100, "Please use a shorter company name"),
    message: z.string().trim().min(1, "Please tell us what you need").max(2000, "Please use 2000 characters at most"),
  });

type Errors = Partial<Record<keyof ContactMessage, string>>;

const emptyForm: ContactMessage = { name: "", email: "", phone: "", company: "", message: "" };

const submitText: Record<NonNullable<FormMode>, string> = {
  service: "Request Free Assessment",
  whatsapp: "Send with WhatsApp",
  email: "Send by Email",
};

const inputStyle = "w-full rounded-lg text-sm pl-10 pr-2 placeholder:text-muted-foreground focus:outline-none focus:ring-1";

interface FieldProps {
  icon: LucideIcon;
  name: keyof ContactMessage;
  label: string;
  type?: string;
  autoComplete?: string;
  maxLength: number;
  value: string;
  error?: string;
  onChange: (name: keyof ContactMessage, value: string) => void;
}

const Field = ({ icon: Icon, name, label, type = "text", autoComplete, maxLength, value, error, onChange }: FieldProps) => {
  const shared = {
    id: `contact-${name}`,
    name,
    placeholder: label,
    maxLength,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(name, e.target.value),
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `contact-${name}-error` : undefined,
    style: { background: "#0F2050", border: `1px solid ${error ? "#f87171" : "rgba(0,212,255,0.15)"}`, color: "#FFFFFF" },
  };
  const isMessage = name === "message";

  return (
    <div>
      <label htmlFor={shared.id} className="sr-only">{label}</label>
      <div className="relative">
        <Icon className={`absolute left-3 w-4 h-4 ${isMessage ? "top-3" : "top-1/2 -translate-y-1/2"}`} style={{ color: "#008CBF" }} />
        {isMessage ? (
          <textarea {...shared} rows={4} className={`${inputStyle} py-3 resize-none`} />
        ) : (
          <input {...shared} type={type} autoComplete={autoComplete} className={`${inputStyle} h-11`} />
        )}
      </div>
      {error && <p id={shared["aria-describedby"]} className="text-xs mt-1" style={{ color: "#f87171" }}>{error}</p>}
    </div>
  );
};

/** Says what really happened to the message, and offers another way when it may not have arrived. */
const Outcome = ({ mode, result, form }: { mode: NonNullable<FormMode>; result: SendResult | "opened"; form: ContactMessage }) => {
  const [copied, setCopied] = useState<"yes" | "no" | null>(null);
  const ways = getContactWays();
  const hasOtherWay = Object.values(ways).some(Boolean);

  if (result === "sent") {
    return (
      <div className="p-3 rounded-lg text-sm text-center" style={{ background: "rgba(72,187,120,0.1)", border: "1px solid rgba(72,187,120,0.3)", color: "#48BB78" }}>
        Thank you. Your message was sent to JSecurity.
      </div>
    );
  }

  const text = {
    opened: mode === "whatsapp"
      ? "WhatsApp opens with your message. Press send there. If nothing opened, use one of these:"
      : "Your email app opens with your message. Press send there. If nothing opened, use one of these:",
    refused: `Your message was not sent. Your text is still here. ${hasOtherWay ? "You can use one of these instead:" : "Please try again later."}`,
    busy: `Too many messages arrived just now, so yours was not sent. Your text is still here. Please try again later${hasOtherWay ? ", or use one of these:" : "."}`,
    "no-answer": `We got no answer, so your message may not have arrived. Your text is still here. Please try again${hasOtherWay ? ", or use one of these:" : "."}`,
  }[result];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(composeMessage(form));
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };

  const linkStyle = "inline-flex items-center gap-1.5 text-sm underline underline-offset-4 hover:text-cyan";

  return (
    <div className="p-4 rounded-lg text-sm space-y-3" style={{ background: "#0F2050", border: "1px solid rgba(0,212,255,0.3)", color: "#FFFFFF" }}>
      <p>{text}</p>
      <div className="flex flex-wrap gap-x-5 gap-y-2">
        {ways.whatsapp && (
          <a href={messageLink("whatsapp", form)} target="_blank" rel="noopener noreferrer" className={linkStyle}>
            <MessageCircle className="w-4 h-4" /> Open WhatsApp
          </a>
        )}
        {ways.email && (
          <a href={messageLink("email", form)} className={linkStyle}>
            <Mail className="w-4 h-4" /> Write an email
          </a>
        )}
        {ways.phone && (
          <a href={ways.phone.href} className={linkStyle}>
            <Phone className="w-4 h-4" /> Call {ways.phone.label}
          </a>
        )}
        <button type="button" onClick={copy} className={linkStyle}>
          <Copy className="w-4 h-4" /> Copy the message
        </button>
      </div>
      {copied === "yes" && <p style={{ color: "#48BB78" }}>Copied. You can paste it anywhere now.</p>}
      {copied === "no" && <p style={{ color: "#f87171" }}>Copying did not work here. Please mark your text in the form and copy it yourself.</p>}
    </div>
  );
};

const ContactForm = ({ mode }: { mode: NonNullable<FormMode> }) => {
  const [form, setForm] = useState<ContactMessage>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<SendResult | "opened" | null>(null);
  const [sending, setSending] = useState(false);
  const busy = useRef(false);
  const trap = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof ContactMessage, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setResult(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;

    const checked = contactSchema(mode).safeParse(form);
    if (!checked.success) {
      const found: Errors = {};
      checked.error.errors.forEach((err) => {
        const field = err.path[0] as keyof ContactMessage;
        if (!found[field]) found[field] = err.message;
      });
      setErrors(found);
      setResult(null);
      const first = Object.keys(emptyForm).find((field) => found[field as keyof ContactMessage]);
      (e.currentTarget.elements.namedItem(first ?? "") as HTMLElement | null)?.focus();
      return;
    }
    const message = checked.data as ContactMessage;

    busy.current = true;
    if (mode === "service") {
      setSending(true);
      setResult(null);
      // Only robots fill in the hidden field.
      const answer = trap.current?.value ? "refused" : await sendToFormService(getFormEndpoint(), message);
      if (answer === "sent") setForm(emptyForm);
      setResult(answer);
      setSending(false);
      busy.current = false;
    } else {
      const link = messageLink(mode, message);
      if (mode === "whatsapp") window.open(link, "_blank", "noopener,noreferrer");
      else window.location.href = link;
      setResult("opened");
      // A double click must not open WhatsApp twice.
      setTimeout(() => { busy.current = false; }, 1000);
    }
  };

  const field = (name: keyof ContactMessage) => ({ name, value: form[name], error: errors[name], onChange: handleChange });

  return (
    <form onSubmit={handleSubmit} noValidate className="glass-card p-4 sm:p-6 space-y-4" aria-label="Request a free assessment">
      <fieldset disabled={sending} className="min-w-0 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field {...field("name")} icon={User} label="Your Name *" autoComplete="name" maxLength={100} />
          <Field
            {...field("email")}
            icon={Mail}
            label={mode === "service" ? "Email Address *" : "Email (optional)"}
            type="email"
            autoComplete="email"
            maxLength={255}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field {...field("phone")} icon={Phone} label="Phone (optional)" type="tel" autoComplete="tel" maxLength={30} />
          <Field {...field("company")} icon={Building} label="Company (optional)" autoComplete="organization" maxLength={100} />
        </div>
        <Field {...field("message")} icon={MessageSquare} label="Describe your security needs *" maxLength={2000} />
      </fieldset>

      {mode === "service" && (
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>
      )}

      <Button type="submit" className="h-auto min-h-11 w-full gap-2 whitespace-normal px-3 py-2 text-sm sm:text-base" size="lg" disabled={sending} style={{ background: "#00D4FF", color: "#07122E" }}>
        {mode === "whatsapp" ? <MessageCircle className="w-4 h-4" /> : <Send className="w-4 h-4" />}
        {sending ? "Sending..." : submitText[mode]}
      </Button>

      <div role="status">
        {result ? (
          <Outcome key={result} mode={mode} result={result} form={form} />
        ) : (
          <p className="text-xs text-center" style={{ color: "#B0BED1" }}>
            {mode === "whatsapp" && "WhatsApp opens with your message. You press send there."}
            {mode === "email" && "Your email app opens with your message. You press send there."}
            {mode === "service" && (
              <>We use your details only to answer you. See our <Link to="/privacy" className="underline hover:text-cyan">privacy policy</Link>.</>
            )}
          </p>
        )}
      </div>
    </form>
  );
};

const ContactSection = () => {
  const ways = getContactWays();
  const mode = getFormMode();
  const reachable = canBeReached();
  const promises = [
    claims.replyTime.confirmed && claims.replyTime.contact,
    claims.roundTheClock.confirmed && claims.roundTheClock.contact,
  ].filter(Boolean);

  const details = [
    { icon: MessageCircle, title: "WhatsApp", way: ways.whatsapp },
    { icon: Phone, title: "Phone", way: ways.phone },
    { icon: Mail, title: "Email", way: ways.email },
    { icon: MapPin, title: "Location", way: { label: site.location, href: "" } },
  ].filter((item) => item.way !== null);

  return (
    <section id="contact" className="section-padding" style={{ background: "#0D1B45" }}>
      <div className="container mx-auto max-w-5xl">
        <div className="text-center mb-12">
          <span className="badge-pill mb-4 inline-block">GET IN TOUCH</span>
          <h2 className="text-3xl md:text-4xl font-display font-black leading-tight" style={{ color: "#FFFFFF" }}>
            Ready to Secure<br /><em className="font-normal italic" style={{ color: "#00D4FF" }}>Your World</em>?
          </h2>
          {reachable && (
            <p className="mt-3 max-w-lg mx-auto" style={{ color: "#B0BED1" }}>
              Get a free, no-obligation security site assessment.
            </p>
          )}
        </div>

        {!reachable && (
          <div className="glass-card p-8 max-w-xl mx-auto text-center">
            <h3 className="text-lg font-display font-semibold mb-3" style={{ color: "#FFFFFF" }}>Our contact details will follow</h3>
            <p className="text-sm leading-relaxed" style={{ color: "#B0BED1" }}>
              We are still setting up our phone number, WhatsApp and email address.
              You will find them here as soon as you can reach us on them.
            </p>
          </div>
        )}

        <div className={mode ? "grid grid-cols-1 md:grid-cols-2 gap-8" : "max-w-xl mx-auto mt-8"}>
          <div className="glass-card p-6 space-y-5 self-start">
            {details.map((item) => (
              <div key={item.title} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(0,212,255,0.1)", border: "1px solid rgba(0,212,255,0.15)" }}>
                  <item.icon className="w-5 h-5" style={{ color: "#00D4FF" }} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium mb-0.5" style={{ color: "#008CBF" }}>{item.title}</div>
                  {item.way.href ? (
                    <a href={item.way.href} className="text-sm break-words hover:text-cyan transition-colors" style={{ color: "#FFFFFF" }}>
                      {item.way.label}
                    </a>
                  ) : (
                    <span className="text-sm" style={{ color: "#FFFFFF" }}>{item.way.label}</span>
                  )}
                </div>
              </div>
            ))}
            {reachable && promises.length > 0 && (
              <p className="text-sm leading-relaxed" style={{ color: "#B0BED1" }}>{promises.join(" ")}</p>
            )}
          </div>
          {mode && <ContactForm mode={mode} />}
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
