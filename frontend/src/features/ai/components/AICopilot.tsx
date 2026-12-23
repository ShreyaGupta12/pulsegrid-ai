import { type FormEvent, useRef, useState } from "react";
import {
  ArrowUp,
  BrainCircuit,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import FeedbackMessage from "@/components/common/FeedbackMessage";
import { askAgent } from "@/services/agent";
import type { AgentResult } from "@/types/agent";

const suggestedQuestions = [
  "Which facilities have critical medicine shortages?",
  "Find facilities with low bed availability.",
  "Summarize today's recorded patient visits.",
  "What redistribution workflows need approval?",
  "Compare inventory availability across facilities.",
];

type CopilotMessage = {
  id: number;
  query: string;
  askedAt: string;
  status: "loading" | "success" | "error";
  result?: AgentResult;
  clarification?: string;
  error?: string;
  sourceTimestamp?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function displayValue(value: unknown): string | null {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  return null;
}

function recordList(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value)
    ? value.map(asRecord).filter((item): item is Record<string, unknown> => item !== null)
    : [];
}

function requestedClarification(query: string, agent: string): string {
  const normalized = query.toLocaleLowerCase();
  if (
    agent === "beds" &&
    /\bfacilit(y|ies)\b/.test(normalized)
  ) {
    return "The bed-capacity response provides district totals only. It does not include facility-level capacity, so it cannot identify which individual facilities have low availability.";
  }
  if (
    agent === "patients" &&
    /\btoday|today's|this morning\b/.test(normalized)
  ) {
    return "The patient-visit response contains a seven-day aggregate, not a today-only count. The figures below should not be read as visits recorded today.";
  }
  if (
    agent === "inventory" &&
    /\bcritical|critically\b/.test(normalized)
  ) {
    return "The inventory response reports recorded LOW, OUT_OF_STOCK, and EXPIRED statuses. The API does not define a separate critical-severity classification.";
  }
  if (
    agent === "inventory" &&
    /\bapproval|approvals|approve|approved\b/.test(normalized)
  ) {
    return "The inventory response does not include approval-status records. Any redistribution options shown below are recommendations for review, not evidence of a pending or completed approval.";
  }
  if (
    agent === "inventory" &&
    /\bcompare|comparison|across facilities|availability\b/.test(normalized)
  ) {
    return "The inventory response includes recorded alerts and redistribution options, but not a complete stock listing for every facility. It cannot provide a full inventory comparison.";
  }
  return "";
}

function getSourceTimestamp(
  result: AgentResult | undefined,
  metadata: Record<string, unknown>,
): string | undefined {
  const data = asRecord(result?.data) ?? {};
  for (const key of ["data_as_of", "source_timestamp", "data_timestamp", "as_of"]) {
    const value = data[key] ?? metadata[key];
    if (typeof value === "string" && !Number.isNaN(Date.parse(value))) {
      return new Date(value).toLocaleString();
    }
  }
  return undefined;
}

function AgentFacts({ result }: { result: AgentResult }) {
  const data = result.data;
  const alerts = recordList(data.inventory_alerts);
  const recommendations = recordList(data.redistribution_recommendations);
  const visits = recordList(data.weekly_visits);
  const isBeds = result.agent === "beds";
  const isPatients = result.agent === "patients";

  if (alerts.length > 0 || recommendations.length > 0) {
    return (
      <div className="mt-4 space-y-4">
        {alerts.length > 0 && (
          <section aria-label="Inventory alerts">
            <h4 className="text-sm font-semibold text-slate-700">Recorded alerts</h4>
            <ul className="mt-2 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
              {alerts.map((alert, index) => (
                <li key={`${String(alert.health_center)}-${String(alert.medicine)}-${index}`} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-800">{displayValue(alert.medicine) ?? "Medicine record"}</p>
                    <p className="mt-1 text-slate-500">
                      {displayValue(alert.health_center) ?? "Facility not provided"}
                      {displayValue(alert.message) ? ` · ${displayValue(alert.message)}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                    {displayValue(alert.status) ?? "Alert"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {recommendations.length > 0 && (
          <section aria-label="Redistribution options">
            <h4 className="text-sm font-semibold text-slate-700">Options for review · not approved transfers</h4>
            <ul className="mt-2 space-y-2">
              {recommendations.map((recommendation, index) => (
                <li key={`${String(recommendation.medicine)}-${index}`} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
                  <p className="font-medium text-slate-800">{displayValue(recommendation.medicine) ?? "Medicine"}</p>
                  <p className="mt-1 leading-6 text-slate-600">
                    {displayValue(recommendation.from_health_center) ?? "Source not provided"}
                    {" → "}
                    {displayValue(recommendation.to_health_center) ?? "Destination not provided"}
                    {displayValue(recommendation.recommended_transfer)
                      ? ` · ${displayValue(recommendation.recommended_transfer)} units suggested`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (isBeds) {
    const bedFacts = [
      { label: "Available", value: data.available_beds },
      { label: "Occupied", value: data.occupied_beds },
      { label: "Total capacity", value: data.total_beds },
    ].filter(
      (fact): fact is { label: string; value: number } =>
        typeof fact.value === "number",
    );
    return bedFacts.length > 0 ? (
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {bedFacts.map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="mt-1 text-lg font-semibold tabular-nums text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    ) : null;
  }

  if (isPatients && visits.length > 0) {
    return (
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {visits.map((visit, index) => (
          <li key={`${String(visit.day)}-${index}`} className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
            <p className="text-slate-500">{displayValue(visit.day) ?? "Recorded day"}</p>
            <p className="mt-1 font-semibold tabular-nums text-slate-800">
              {displayValue(visit.visits) ?? "—"} visits
            </p>
          </li>
        ))}
      </ul>
    );
  }

  return null;
}

function ResponseDetails({
  result,
  sourceTimestamp,
}: {
  result: AgentResult;
  sourceTimestamp?: string;
}) {
  const data = asRecord(result.data) ?? {};
  const source = displayValue(data.summary_source);
  const sourceLabel = source === "gemini"
    ? "AI summary grounded in returned operational records"
    : source === "rules"
      ? "Rules-based summary of returned operational records"
      : "Summary of returned operational records";

  return (
    <div className="mt-4 border-t border-slate-200 pt-3 text-xs leading-5 text-slate-500">
      <p>Source: authenticated operations API · {result.agent} agent · {sourceLabel}</p>
      <p>Endpoint: /api/v1/agents/query</p>
      <p>
        {sourceTimestamp
          ? `Data timestamp: ${sourceTimestamp}`
          : "Data timestamp: not provided by this API response."}
      </p>
    </div>
  );
}

export default function AICopilot({
  variant = "compact",
}: {
  variant?: "hero" | "compact";
}) {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<CopilotMessage[]>([]);
  const nextMessageId = useRef(0);
  const loading = messages.some((message) => message.status === "loading");

  async function submitQuestion(prompt = question) {
    const query = prompt.trim();
    if (!query || loading) return;

    const id = nextMessageId.current++;
    const askedAt = new Date().toISOString();
    setQuestion("");
    setMessages((current) => [
      ...current,
      { id, query, askedAt, status: "loading" },
    ]);

    try {
      const response = await askAgent(query);
      const result = Object.values(response.results)[0];
      const clarification = result
        ? result.success
          ? requestedClarification(query, result.agent)
          : "The operations service could not answer this question from the available records. Try asking about recorded inventory, bed capacity, doctor attendance, or aggregate patient visits."
        : "The operations service returned no agent result. Try a question about recorded inventory, beds, doctors, or patient visits.";
      setMessages((current) =>
        current.map((message) =>
          message.id === id
            ? {
                ...message,
                status: "success",
                result: result?.success ? result : undefined,
                clarification,
                sourceTimestamp: getSourceTimestamp(result, response.metadata),
              }
            : message,
        ),
      );
    } catch (requestError) {
      setMessages((current) =>
        current.map((message) =>
          message.id === id
            ? {
                ...message,
                status: "error",
                error:
                  requestError instanceof Error
                    ? requestError.message
                    : "The copilot request could not be completed. Please try again.",
              }
            : message,
        ),
      );
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuestion();
  }

  return (
    <section
      aria-labelledby="copilot-heading"
      className={`copilot-panel surface-card overflow-hidden rounded-3xl border border-slate-200 bg-white ${
        variant === "hero" ? "copilot-panel-hero" : ""
      }`}
    >
      <div className={variant === "hero" ? "p-5 sm:p-8" : "p-5 sm:p-6"}>
        <div className="flex items-start gap-3">
          <span className="mt-1 rounded-xl bg-teal-50 p-2.5 text-teal-800">
            <BrainCircuit size={21} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            {variant === "hero" ? (
              <>
                <p className="page-eyebrow">PulseGrid AI · Operations copilot</p>
                <h1 id="copilot-heading" className="page-title">
                  Your healthcare operations copilot
                </h1>
                <p className="page-description">
                  Ask about recorded facility inventory, bed capacity, doctor
                  attendance, and aggregate patient visits.
                </p>
              </>
            ) : (
              <>
                <h2 id="copilot-heading" className="text-lg font-semibold text-slate-900">
                  Ask the operations copilot
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Answers use role-authorized operational records. Patient-level
                  records are not included in this workflow.
                </p>
              </>
            )}
          </div>
        </div>

        <form
          className="mt-5 flex flex-col gap-2 rounded-2xl border border-slate-300 bg-white p-2 shadow-sm sm:flex-row sm:items-center"
          onSubmit={handleSubmit}
        >
          <label className="sr-only" htmlFor={`copilot-question-${variant}`}>
            Ask the district operations copilot
          </label>
          <input
            id={`copilot-question-${variant}`}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask about medicine shortages, beds, or recorded visits…"
            maxLength={1000}
            autoComplete="off"
            className="min-h-12 min-w-0 flex-1 border-0 bg-transparent px-3 text-base text-slate-900 shadow-none outline-none placeholder:text-slate-400 focus:outline-none"
            aria-describedby={`copilot-help-${variant}`}
          />
          <button
            type="submit"
            disabled={loading || question.trim().length < 2}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-teal-800 px-5 font-semibold text-white hover:bg-teal-900 disabled:opacity-55"
          >
            {loading ? (
              <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
            ) : (
              <ArrowUp size={18} aria-hidden="true" />
            )}
            <span>{loading ? "Searching…" : "Ask"}</span>
          </button>
        </form>
        <p id={`copilot-help-${variant}`} className="mt-2 text-xs text-slate-500">
          Answers are grounded in records returned by the authenticated operations API.
        </p>

        {messages.length === 0 ? (
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Try asking
            </p>
            <div className="flex flex-wrap gap-2">
              {suggestedQuestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => void submitQuestion(prompt)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs leading-5 text-slate-700 hover:border-teal-300 hover:bg-teal-50 disabled:opacity-50 sm:text-sm"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <section
            aria-label="Copilot conversation"
            aria-live="polite"
            aria-busy={loading}
            className={`mt-5 space-y-4 ${variant === "hero" ? "max-h-[22rem] overflow-y-auto pr-1" : "max-h-[28rem] overflow-y-auto pr-1"}`}
          >
            {messages.map((message) => (
              <article key={message.id} className="space-y-3">
                <div className="ml-auto max-w-[92%] rounded-2xl rounded-br-md bg-slate-100 px-4 py-3 text-sm leading-6 text-slate-800 sm:max-w-[85%]">
                  {message.query}
                </div>
                <div className="max-w-[96%] rounded-2xl rounded-bl-md border border-teal-100 bg-teal-50/70 px-4 py-4 sm:max-w-[90%]">
                  {message.status === "loading" ? (
                    <p role="status" className="flex items-center gap-2 text-sm text-teal-900">
                      <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                      Checking recorded operational data…
                    </p>
                  ) : message.status === "error" ? (
                    <div className="space-y-3">
                      <FeedbackMessage tone="error">
                        {message.error ?? "The copilot request could not be completed."}
                      </FeedbackMessage>
                      <button
                        type="button"
                        onClick={() => void submitQuestion(message.query)}
                        className="text-sm font-semibold text-teal-900 underline underline-offset-2"
                      >
                        Try this question again
                      </button>
                    </div>
                  ) : message.result ? (
                    <>
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-teal-900">
                        <Sparkles size={15} aria-hidden="true" />
                        {message.result.agent} response
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-800">
                        {message.result.summary}
                      </p>
                      {message.clarification && (
                        <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-950">
                          {message.clarification}
                        </p>
                      )}
                      <AgentFacts result={message.result} />
                      <ResponseDetails
                        result={message.result}
                        sourceTimestamp={message.sourceTimestamp}
                      />
                      <p className="mt-2 text-right text-[11px] text-slate-500">
                        Asked {new Date(message.askedAt).toLocaleString()}
                      </p>
                    </>
                  ) : (
                    <p className="text-sm leading-6 text-slate-700">
                      {message.clarification}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </section>
  );
}
