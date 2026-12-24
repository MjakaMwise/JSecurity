import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import ContactSection from "@/components/ContactSection";
import { sendToFormService, toInternationalDigits } from "@/lib/contact";
import { changeSettings } from "./changeSettings";

const nothing = { phone: "", whatsapp: "", email: "" };
const PHONE = "0700 000 000";
const SERVICE = "https://forms.example/f/1?access_key=public-key";

const show = () => render(<ContactSection />, { wrapper: MemoryRouter });
const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const fillIn = () => {
  type(/name/i, "Asha Test");
  type(/email/i, "asha@example.com");
  type(/describe/i, "Two gates & a yard, 50% open");
};
const submit = () => fireEvent.click(screen.getByRole("button", { name: /send|request/i }));
const messageField = () => screen.getByLabelText(/describe/i) as HTMLTextAreaElement;

const answer = (body: string, init: ResponseInit = {}, type = "application/json") =>
  new Response(body, { status: 200, headers: { "content-type": type }, ...init });

let open: ReturnType<typeof vi.fn>;
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  open = vi.fn();
  fetchMock = vi.fn();
  vi.stubGlobal("open", open);
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("VITE_FORM_ENDPOINT", "");
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("phone numbers", () => {
  it.each([
    ["0700 000 000", "254700000000"],
    ["+254 700 000 000", "254700000000"],
    ["+254 (0)700-000-000", "254700000000"],
    ["00254700000000", "254700000000"],
    ["700000000", "254700000000"],
    ["020 000 0000", "254200000000"],
    ["+44 7700 900000", "447700900000"],
  ])("understands %s", (written, digits) => {
    expect(toInternationalDigits(written)).toBe(digits);
  });

  it.each(["", "   ", "0700 000", "0700 000 00", "to be added", "+254"])("does not accept '%s'", (written) => {
    expect(toInternationalDigits(written)).toBe("");
  });
});

describe("contact section without contact details", () => {
  it("says that the details will follow and shows no form", () => {
    changeSettings(nothing);
    show();
    expect(screen.getByText(/contact details will follow/i)).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("treats a number that cannot work as empty", () => {
    changeSettings({ ...nothing, phone: "0700 000", whatsapp: "soon", email: "info" });
    show();
    expect(screen.getByText(/contact details will follow/i)).toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("shows only the phone number when that is all there is", () => {
    changeSettings({ ...nothing, phone: PHONE });
    show();
    expect(screen.getByRole("link", { name: PHONE })).toHaveAttribute("href", "tel:+254700000000");
    expect(screen.queryByText(/will follow/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });
});

describe("contact form with WhatsApp", () => {
  beforeEach(() => changeSettings({ ...nothing, whatsapp: PHONE }));

  it("explains what is missing and goes to the first missing field", () => {
    show();
    submit();
    expect(screen.getByText(/enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/tell us what you need/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/name/i)).toHaveFocus();
    expect(open).not.toHaveBeenCalled();
  });

  it("opens WhatsApp with the whole message, once, and keeps the text", () => {
    show();
    fillIn();
    submit();
    submit();
    expect(open).toHaveBeenCalledTimes(1);
    const link = new URL(open.mock.calls[0][0]);
    expect(link.origin + link.pathname).toBe("https://wa.me/254700000000");
    expect(link.searchParams.get("text")).toContain("Asha Test");
    expect(link.searchParams.get("text")).toContain("Two gates & a yard, 50% open");
    expect(messageField().value).toBe("Two gates & a yard, 50% open");
    expect(screen.getByText(/press send there. if nothing opened/i)).toBeInTheDocument();
    expect(screen.queryByText(/was sent/i)).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("lets people copy the message, and says so when that fails", async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("no"));
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    show();
    fillIn();
    submit();
    fireEvent.click(screen.getByRole("button", { name: /copy/i }));
    expect(await screen.findByText(/^copied/i)).toBeInTheDocument();
    expect(writeText.mock.calls[0][0]).toContain("Two gates & a yard");
    fireEvent.click(screen.getByRole("button", { name: /copy/i }));
    expect(await screen.findByText(/copying did not work/i)).toBeInTheDocument();
  });
});

describe("contact form with email only", () => {
  it("offers the written message in the email app", () => {
    changeSettings({ ...nothing, email: "office@example.com" });
    show();
    type(/name/i, "Asha Test");
    type(/describe/i, "Line one\nLine two");
    submit();
    const href = screen.getByRole("link", { name: /write an email/i }).getAttribute("href") ?? "";
    expect(href).toMatch(/^mailto:office@example\.com\?subject=/);
    expect(new URL(href).searchParams.get("body")).toContain("Line one\r\nLine two");
    expect(messageField().value).toBe("Line one\nLine two");
  });
});

describe("contact form with a form service", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_FORM_ENDPOINT", SERVICE);
    changeSettings({ ...nothing, whatsapp: PHONE });
  });

  it("sends once and says so only after a good answer", async () => {
    let respond: (response: Response) => void = () => undefined;
    fetchMock.mockReturnValue(new Promise<Response>((resolve) => { respond = resolve; }));
    show();
    fillIn();
    submit();
    fireEvent.submit(screen.getByRole("form"));
    expect(await screen.findByRole("button", { name: /sending/i })).toBeDisabled();
    expect(screen.queryByText(/was sent/i)).not.toBeInTheDocument();

    respond(answer('{"success":true}'));
    expect(await screen.findByText(/your message was sent/i)).toBeInTheDocument();
    expect(messageField().value).toBe("");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [address, request] = fetchMock.mock.calls[0];
    expect(address).toBe(SERVICE);
    expect(JSON.parse(request.body)).toMatchObject({
      name: "Asha Test",
      email: "asha@example.com",
      message: "Two gates & a yard, 50% open",
      access_key: "public-key",
    });
  });

  it.each([
    ["an error", () => answer('{"error":"no"}', { status: 500 })],
    ["a no inside a good status", () => answer('{"success":"false","message":"limit reached"}')],
    ["a list of errors", () => answer('{"errors":[{"message":"bad"}]}')],
    ["a web page, because the address is wrong", () => answer("<!doctype html>", {}, "text/html")],
  ])("keeps the text and offers WhatsApp after %s", async (_name, response) => {
    fetchMock.mockResolvedValue(response());
    show();
    fillIn();
    submit();
    expect(await screen.findByText(/was not sent/i)).toBeInTheDocument();
    expect(messageField().value).toBe("Two gates & a yard, 50% open");
    const link = screen.getByRole("link", { name: /open whatsapp/i }).getAttribute("href") ?? "";
    expect(new URL(link).searchParams.get("text")).toContain("Two gates & a yard, 50% open");
  });

  it("does not claim anything when there is no answer", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    show();
    fillIn();
    submit();
    expect(await screen.findByText(/may not have arrived/i)).toBeInTheDocument();
    expect(messageField().value).toBe("Two gates & a yard, 50% open");
    fetchMock.mockResolvedValue(answer("{}"));
    submit();
    expect(await screen.findByText(/your message was sent/i)).toBeInTheDocument();
  });

  it("gives up on a service that never answers", async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementation((_address, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")));
    }));
    const result = sendToFormService(SERVICE, { name: "", email: "", phone: "", company: "", message: "" }, 1000);
    await vi.advanceTimersByTimeAsync(1001);
    await expect(result).resolves.toBe("no-answer");
  });

  it("needs an address to answer to", () => {
    show();
    type(/name/i, "Asha Test");
    type(/describe/i, "Hello");
    submit();
    expect(screen.getByText(/enter your email address/i)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends nothing when a robot filled in the hidden field", async () => {
    const { container } = show();
    fillIn();
    (container.querySelector('input[name="website"]') as HTMLInputElement).value = "http://spam.example";
    submit();
    await waitFor(() => expect(screen.getByText(/was not sent/i)).toBeInTheDocument());
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
