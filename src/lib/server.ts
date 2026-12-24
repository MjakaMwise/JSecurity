/** The optional server behind the admin area. Without its address the website works on its own. */

/** Sample data instead of a server, for looking at the screens during development. A finished website never has it. */
export const isDemo = (): boolean => import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === "true";

export const getServerAddress = (): string => (import.meta.env.VITE_API_URL ?? "").trim().replace(/\/+$/, "");

export const hasServer = (): boolean => isDemo() || getServerAddress() !== "";

/** What went wrong, in words for people. The status is 0 when there was no answer at all. */
export class ServerError extends Error {
  constructor(
    message: string,
    readonly status: number,
    /** Problems with single form fields, by the name of the field. */
    readonly fields: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ServerError";
  }
}

interface Question {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  token?: string;
  timeout?: number;
}

const noAnswer = (method: string) =>
  method === "GET"
    ? "The server does not answer. Please check your connection and try again."
    : "The server does not answer, so your change may not have been saved. Please check your connection and try again.";

export const askServer = async <T>(path: string, { method = "GET", body, token, timeout = 20_000 }: Question = {}): Promise<T> => {
  if (import.meta.env.DEV && isDemo()) {
    const { answerWithSamples } = await import("@/api/mockData");
    return answerWithSamples(method, path, body, token) as T;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    let response: Response;
    let text: string;
    try {
      response = await fetch(`${getServerAddress()}${path}`, {
        method,
        headers: {
          ...(body !== undefined && { "Content-Type": "application/json" }),
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
      text = await response.text();
    } catch {
      throw new ServerError(noAnswer(method), 0);
    }

    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      // A web page instead of data: this is not our server, or its host shows an error page.
      throw new ServerError("The server gave an answer that we cannot read. Please try again in a moment.", response.ok ? 502 : response.status);
    }
    if (!response.ok) {
      const { detail, fields } = (data ?? {}) as { detail?: unknown; fields?: Record<string, string> };
      const message = typeof detail === "string" ? detail : "The server could not do this. Please try again in a moment.";
      throw new ServerError(message, response.status, fields);
    }
    return data as T;
  } finally {
    clearTimeout(timer);
  }
};

export const errorText = (error: unknown): string =>
  error instanceof ServerError ? error.message : "Something went wrong. Please try again.";
