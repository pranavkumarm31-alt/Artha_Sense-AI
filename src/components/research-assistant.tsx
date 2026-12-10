"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SimpleTooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Database,
  ExternalLink,
  FileText,
  Globe,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export interface Citation {
  id: string;
  kind: "observation" | "forecast" | "analysis" | "anomaly" | "document";
  title: string;
  content: string;
  source_name: string;
  source_url: string;
  observation_period: string | null;
  publication_date: string | null;
  metadata: Record<string, unknown>;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  citations: Citation[];
  created_at?: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
}

const SUGGESTED_PROMPTS = [
  {
    title: "Analyse India's latest GDP growth",
    query: "Analyse India's latest GDP growth, sectoral GVA contribution, and growth trajectory.",
    category: "National Accounts",
  },
  {
    title: "Explain recent CPI inflation against RBI target",
    query:
      "Explain recent CPI inflation against the RBI target band (4% ± 2%) and identify food vs core drivers.",
    category: "Price Stability",
  },
  {
    title: "Compare WPI and CPI trends",
    query:
      "Compare WPI wholesale inflation and CPI retail inflation trends and evaluate producer margin transmission.",
    category: "Inflation Dynamics",
  },
  {
    title: "Which IIP sectors are slowing?",
    query:
      "Which IIP industrial sectors (mining, manufacturing, electricity) are accelerating or slowing?",
    category: "Industrial Output",
  },
  {
    title: "Summarise current anomalies",
    query: "Summarise current economic anomalies detected across GDP, CPI, WPI, and IIP.",
    category: "Statistical Signals",
  },
  {
    title: "Compare state GSDP forecasts",
    query:
      "Compare state GSDP growth forecasts between Maharashtra, Gujarat, Tamil Nadu, Karnataka, and Uttar Pradesh.",
    category: "State Intelligence",
  },
];

interface ModelInfo {
  provider: "ollama" | "openai" | "standalone";
  status: "connected" | "configured" | "deterministic_grounding" | "offline";
  active_model: string;
  available_models: string[];
  details: { message?: string; ollama_url?: string };
}

interface ResearchAssistantProps {
  initialQuestion?: string;
}

export function ResearchAssistant({ initialQuestion }: ResearchAssistantProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState(initialQuestion || "");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [expandedSources, setExpandedSources] = useState<Record<number, boolean>>({});

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<number | null>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, []);

  // Handle elapsed seconds timer while sending
  useEffect(() => {
    if (sending) {
      setElapsedSeconds(0);
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sending]);

  // Load model status
  useEffect(() => {
    fetch("/api/research/models", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data && !data.error) setModelInfo(data as ModelInfo);
      })
      .catch(() => null);
  }, []);

  // Load conversation history
  useEffect(() => {
    let active = true;
    fetch("/api/research/history", { cache: "no-store" })
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok || payload.error) throw new Error(payload.error ?? "History unavailable.");
        if (!active) return;
        const items = payload as Conversation[];
        setConversations(items);
        if (items.length > 0 && !initialQuestion) {
          setConversationId(items[0].id);
          setMessages(items[0].messages);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "History unavailable");
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [initialQuestion]);

  // Auto-send if initialQuestion was passed
  useEffect(() => {
    if (initialQuestion && initialQuestion.trim().length > 0) {
      void sendQuestion(undefined, initialQuestion);
    }
  }, [initialQuestion]);

  const startNewConversation = () => {
    setConversationId(null);
    setMessages([]);
    setQuestion("");
    setError(null);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyCode = (codeText: string, key: string) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeKey(key);
    setTimeout(() => setCopiedCodeKey(null), 2000);
  };

  const sendQuestion = async (e?: FormEvent, queryOverride?: string) => {
    e?.preventDefault();
    const text = (queryOverride ?? question).trim();
    if (!text || sending) return;

    setSending(true);
    setError(null);
    setMessages((curr) => [...curr, { role: "user", content: text, citations: [] }]);
    setQuestion("");

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90_000); // 90s statutory timeout

    try {
      const res = await fetch("/api/research/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, conversation_id: conversationId }),
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeoutId);

      const payload = await res.json();
      if (!res.ok || payload.error) {
        throw new Error(payload.error ?? payload.detail ?? "Research request failed.");
      }

      const answer = payload as {
        conversation_id: string;
        answer: string;
        citations: Citation[];
      };

      setConversationId(answer.conversation_id);
      setMessages((curr) => [
        ...curr,
        { role: "assistant", content: answer.answer, citations: answer.citations },
      ]);

      // Update conversations sidebar
      setConversations((curr) => {
        const existing = curr.find((c) => c.id === answer.conversation_id);
        const updated = existing
          ? {
              ...existing,
              messages: [
                ...existing.messages,
                { role: "user" as const, content: text, citations: [] },
                { role: "assistant" as const, content: answer.answer, citations: answer.citations },
              ],
            }
          : {
              id: answer.conversation_id,
              title: text.slice(0, 100),
              messages: [
                { role: "user" as const, content: text, citations: [] },
                { role: "assistant" as const, content: answer.answer, citations: answer.citations },
              ],
            };
        return [updated, ...curr.filter((c) => c.id !== answer.conversation_id)];
      });
    } catch (err: unknown) {
      setMessages((curr) => curr.slice(0, -1));
      setQuestion(text);
      if (err instanceof Error && err.name === "AbortError") {
        setError("Request timed out after 90 seconds. Please try a more specific question.");
      } else {
        setError(err instanceof Error ? err.message : "Research service unavailable.");
      }
    } finally {
      setSending(false);
    }
  };

  const regenerateLast = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
    if (lastUserMsg) {
      void sendQuestion(undefined, lastUserMsg.content);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendQuestion();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setQuestion(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = `${Math.min(e.target.scrollHeight, 180)}px`;
  };

  return (
    <div className="flex h-[calc(100vh-8.5rem)] rounded border border-border bg-surface-1 shadow-sm overflow-hidden relative">
      {/* 1. History Sidebar (Collapsible) */}
      <aside
        className={cn(
          "border-r border-border bg-surface-1/50 transition-all duration-200 flex flex-col z-10 select-none",
          sidebarOpen ? "w-64" : "w-0 overflow-hidden"
        )}
      >
        <div className="p-3 border-b border-border flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={startNewConversation}
            className="w-full justify-start gap-1.5 text-xs h-8 border-dashed"
          >
            <Plus className="h-3.5 w-3.5 text-brand" />
            <span>New Inquiry</span>
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <p className="px-2 py-1 text-2xs font-mono font-medium text-fg-subtle uppercase">
            Inquiry History
          </p>
          {loadingHistory ? (
            <div className="px-3 py-4 text-xs text-fg-muted font-mono animate-pulse">
              Loading history...
            </div>
          ) : conversations.length === 0 ? (
            <div className="px-3 py-6 text-2xs text-fg-subtle text-center">
              No previous inquiries recorded.
            </div>
          ) : (
            conversations.map((c) => {
              const isSelected = c.id === conversationId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setConversationId(c.id);
                    setMessages(c.messages);
                    setError(null);
                  }}
                  className={cn(
                    "w-full text-left px-2.5 py-2 rounded text-xs truncate transition-colors flex items-center gap-2",
                    isSelected
                      ? "bg-brand/10 text-brand font-semibold"
                      : "text-fg-muted hover:bg-surface-2 hover:text-fg"
                  )}
                >
                  <FileText className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  <span className="truncate">{c.title || "Inquiry Session"}</span>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* 2. Main Chat Column */}
      <div className="flex-1 flex flex-col min-w-0 bg-surface-1">
        {/* Top Header of Chat Area */}
        <div className="h-10 border-b border-border px-4 flex items-center justify-between text-xs font-mono text-fg-muted bg-surface-1/90">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1 rounded text-fg-muted hover:bg-surface-2 hover:text-fg"
              aria-label="Toggle history sidebar"
            >
              {sidebarOpen ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
            <span className="font-semibold text-fg">ArthaSense Research Agent</span>
            {modelInfo?.status === "connected" ? (
              <span className="text-2xs px-2 py-0.5 rounded bg-positive/10 text-positive border border-positive/20 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-positive animate-pulse" />
                <span>Ollama: {modelInfo.active_model}</span>
              </span>
            ) : (
              <span className="text-2xs px-2 py-0.5 rounded bg-brand/10 text-brand border border-brand/20 flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" />
                <span>Deterministic Grounded Engine (MoSPI/RBI)</span>
              </span>
            )}
          </div>

          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={regenerateLast}
              disabled={sending}
              className="h-7 text-2xs gap-1 text-fg-muted hover:text-fg"
            >
              <RefreshCw className={cn("h-3 w-3", sending && "animate-spin")} />
              <span>Regenerate</span>
            </Button>
          )}
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.length === 0 ? (
            /* Welcome Screen */
            <div className="max-w-2xl mx-auto py-8 text-center space-y-6">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded border border-brand/40 bg-brand/10 text-brand">
                <Sparkles className="h-6 w-6" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-fg tracking-tight">
                  Your Economic Intelligence & AI Research Assistant
                </h2>
                <p className="text-xs text-fg-muted max-w-lg mx-auto leading-relaxed">
                  Explore macroeconomic insights, analyse official observations from MoSPI and State
                  DES, and receive evidence-grounded, zero-hallucination briefings.
                </p>
              </div>

              {/* Functional Prompt Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pt-2">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => void sendQuestion(undefined, p.query)}
                    className="p-3.5 rounded border border-border bg-surface-2/50 hover:bg-surface-2 hover:border-brand/40 transition-all text-xs group"
                  >
                    <span className="text-2xs font-mono font-medium text-brand block mb-1">
                      {p.category}
                    </span>
                    <span className="font-medium text-fg group-hover:text-brand transition-colors block">
                      {p.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /* Render Message List */
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((msg, idx) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={`msg-${idx}-${msg.role}`}
                    className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}
                  >
                    {!isUser && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-brand/40 bg-brand/10 text-brand">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={cn(
                        "rounded p-4 max-w-[85%] text-xs space-y-2.5",
                        isUser
                          ? "bg-brand/10 border border-brand/30 text-fg"
                          : "bg-surface-2 border border-border text-fg shadow-xs"
                      )}
                    >
                      {/* Badge on Assistant message */}
                      {!isUser && (
                        <div className="flex items-center justify-between border-b border-border pb-1.5 mb-2 text-2xs font-mono text-fg-subtle">
                          <span className="flex items-center gap-1 text-positive">
                            <ShieldCheck className="h-3.5 w-3.5" />
                            <span>Grounded in ArthaSense Data</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(msg.content, idx)}
                            className="inline-flex items-center gap-1 text-fg-subtle hover:text-fg transition-colors"
                            aria-label="Copy answer"
                          >
                            {copiedIndex === idx ? (
                              <Check className="h-3 w-3 text-positive" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>{copiedIndex === idx ? "Copied" : "Copy"}</span>
                          </button>
                        </div>
                      )}

                      {/* Content with Markdown Rendering */}
                      {isUser ? (
                        <p className="whitespace-pre-wrap font-medium">{msg.content}</p>
                      ) : (
                        <div className="prose prose-invert max-w-none text-xs leading-relaxed space-y-3 font-normal">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            components={{
                              p: ({ children }) => (
                                <p className="mb-2 leading-relaxed">{children}</p>
                              ),
                              table: ({ children }) => (
                                <div className="overflow-x-auto my-3 border border-border rounded">
                                  <table className="w-full text-2xs border-collapse">
                                    {children}
                                  </table>
                                </div>
                              ),
                              th: ({ children }) => (
                                <th className="bg-surface-3 px-2.5 py-1.5 font-mono text-left font-semibold border-b border-border">
                                  {children}
                                </th>
                              ),
                              td: ({ children }) => (
                                <td className="px-2.5 py-1.5 border-b border-border tabular-nums font-mono">
                                  {children}
                                </td>
                              ),
                              code: ({ className, children }) => {
                                const codeContent = String(children).replace(/\n$/, "");
                                const isMultiline = codeContent.includes("\n");
                                if (isMultiline) {
                                  const key = `code-${idx}-${codeContent.slice(0, 10)}`;
                                  return (
                                    <div className="relative my-3 rounded bg-surface-3 border border-border p-3 font-mono text-2xs">
                                      <button
                                        type="button"
                                        onClick={() => copyCode(codeContent, key)}
                                        className="absolute right-2 top-2 p-1 rounded bg-surface-1 border border-border text-fg-subtle hover:text-fg"
                                        aria-label="Copy code"
                                      >
                                        {copiedCodeKey === key ? (
                                          <Check className="h-3 w-3 text-positive" />
                                        ) : (
                                          <Copy className="h-3 w-3" />
                                        )}
                                      </button>
                                      <pre className="overflow-x-auto">
                                        <code>{codeContent}</code>
                                      </pre>
                                    </div>
                                  );
                                }
                                return (
                                  <code className="px-1 py-0.5 rounded bg-surface-3 font-mono text-2xs text-brand">
                                    {children}
                                  </code>
                                );
                              },
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      )}

                      {/* Phase 7: Clean Evidence and Expandable Supporting Data */}
                      {!isUser && msg.citations && msg.citations.length > 0 && (
                        <div className="pt-2.5 border-t border-border mt-3 space-y-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedSources((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className="w-full flex items-center justify-between py-1 text-2xs font-mono font-semibold text-fg-subtle hover:text-fg transition-colors"
                          >
                            <span className="flex items-center gap-1.5 uppercase">
                              <BookOpen className="h-3 w-3 text-brand" />
                              <span>Sources and supporting data ({msg.citations.length})</span>
                            </span>
                            <span className="text-2xs text-brand underline font-sans">
                              {expandedSources[idx] ? "Hide details ▲" : "Show details ▼"}
                            </span>
                          </button>

                          {/* Quick Citation Pills */}
                          <div className="flex flex-wrap gap-1.5">
                            {msg.citations.map((cite, cIdx) => (
                              <button
                                key={cite.id || `cite-${cIdx}`}
                                type="button"
                                onClick={() => setActiveCitation(cite)}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-1 border border-border hover:border-brand text-2xs font-mono text-fg-muted hover:text-fg transition-colors"
                              >
                                <span className="text-brand font-bold">[S{cIdx + 1}]</span>
                                <span className="truncate max-w-[150px]">{cite.title}</span>
                              </button>
                            ))}
                          </div>

                          {/* Expandable Supporting Data Table */}
                          {expandedSources[idx] && (
                            <div className="mt-2 rounded border border-border bg-surface-1 p-2.5 space-y-2 overflow-x-auto text-2xs">
                              <table className="w-full text-left font-mono border-collapse">
                                <thead>
                                  <tr className="border-b border-border text-fg-subtle">
                                    <th className="py-1 px-1.5">ID</th>
                                    <th className="py-1 px-1.5">Source</th>
                                    <th className="py-1 px-1.5">Indicator / Topic</th>
                                    <th className="py-1 px-1.5">Period</th>
                                    <th className="py-1 px-1.5">Observed Value</th>
                                    <th className="py-1 px-1.5">Official Link</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {msg.citations.map((cite, cIdx) => {
                                    const meta = cite.metadata || {};
                                    const val =
                                      meta.value ?? meta.latest_value ?? meta.growth_rate ?? "—";
                                    const unit = meta.unit ? String(meta.unit) : "";
                                    return (
                                      <tr
                                        key={`source-row-${cite.id || cIdx}`}
                                        className="border-b border-border/50 hover:bg-surface-2 transition-colors cursor-pointer"
                                        tabIndex={0}
                                        onClick={() => setActiveCitation(cite)}
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter" || e.key === " ") {
                                            e.preventDefault();
                                            setActiveCitation(cite);
                                          }
                                        }}
                                      >
                                        <td className="py-1.5 px-1.5 font-bold text-brand">
                                          [S{cIdx + 1}]
                                        </td>
                                        <td className="py-1.5 px-1.5 text-fg truncate max-w-[130px]">
                                          {cite.source_name || "Official Government Release"}
                                        </td>
                                        <td className="py-1.5 px-1.5 text-fg truncate max-w-[160px]">
                                          {cite.title}
                                        </td>
                                        <td className="py-1.5 px-1.5 tabular-nums text-fg-muted">
                                          {cite.observation_period || "Latest"}
                                        </td>
                                        <td className="py-1.5 px-1.5 tabular-nums text-positive font-semibold">
                                          {typeof val === "number" ? `${val} ${unit}` : String(val)}
                                        </td>
                                        <td className="py-1.5 px-1.5">
                                          {cite.source_url ? (
                                            <a
                                              href={cite.source_url}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              onClick={(e) => e.stopPropagation()}
                                              className="text-brand hover:underline inline-flex items-center gap-0.5"
                                            >
                                              <span>Verify</span>
                                              <ExternalLink className="h-2.5 w-2.5" />
                                            </a>
                                          ) : (
                                            <span className="text-fg-subtle">Internal</span>
                                          )}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border bg-surface-2 text-fg">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Thinking Indicator (Real elapsed time, no fake streaming) */}
              {sending && (
                <div className="flex gap-3 justify-start">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-brand/40 bg-brand/10 text-brand">
                    <Bot className="h-4 w-4 animate-pulse" />
                  </div>
                  <div className="rounded p-4 bg-surface-2 border border-border text-xs flex items-center gap-3">
                    <RefreshCw className="h-4 w-4 animate-spin text-brand" />
                    <div className="space-y-0.5">
                      <p className="font-semibold text-fg">Retrieving official evidence...</p>
                      <p className="text-2xs font-mono text-fg-subtle flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>Elapsed: {elapsedSeconds}s</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Banner */}
              {error && (
                <div className="rounded border border-negative/30 bg-negative/5 p-3.5 text-xs text-negative space-y-1">
                  <p className="font-semibold">Unable to complete research query</p>
                  <p className="text-2xs text-fg-muted">{error}</p>
                  {error.includes("503") && (
                    <p className="text-2xs font-mono text-fg-subtle pt-1">
                      Check that the Python FastAPI backend is running on port 8000.
                    </p>
                  )}
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* 3. Sticky Composer */}
        <div className="border-t border-border p-3 sm:p-4 bg-surface-1">
          <form onSubmit={sendQuestion} className="max-w-3xl mx-auto flex items-end gap-2">
            <textarea
              ref={textareaRef}
              rows={1}
              value={question}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Ask about GDP, CPI inflation, WPI wholesale prices, IIP factory output, anomalies..."
              disabled={sending}
              className="flex-1 resize-none rounded border border-border bg-surface-2 px-3.5 py-2.5 text-xs text-fg placeholder:text-fg-subtle focus:outline-none focus:ring-2 focus:ring-brand disabled:opacity-50 min-h-[40px] max-h-[160px]"
            />
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={sending || !question.trim()}
              className="h-10 px-4 shrink-0 text-xs gap-1"
            >
              <Send className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
          <p className="text-2xs font-mono text-fg-subtle text-center mt-2">
            Press Enter to send, Shift + Enter for new line. Evidence retrieved from official
            MoSPI/RBI data repositories.
          </p>
        </div>
      </div>

      {/* 4. Slide-over Citations Drawer */}
      {activeCitation && (
        <aside
          className="absolute right-0 top-0 bottom-0 w-80 sm:w-96 border-l border-border bg-surface-1 shadow-xl z-30 p-5 flex flex-col justify-between animate-fade-in"
          aria-label="Citation Details"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="text-2xs font-mono font-bold text-brand uppercase">
                Official Evidence Source
              </span>
              <button
                type="button"
                onClick={() => setActiveCitation(null)}
                className="p-1 rounded text-fg-muted hover:text-fg hover:bg-surface-2"
                aria-label="Close citation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-fg leading-snug">{activeCitation.title}</h3>
              <div className="flex items-center gap-2 text-2xs font-mono text-fg-muted">
                <span>{activeCitation.source_name}</span>
                {activeCitation.observation_period && (
                  <>
                    <span>•</span>
                    <span className="text-fg font-semibold">
                      {activeCitation.observation_period}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="p-3 rounded bg-surface-2 border border-border text-xs leading-relaxed text-fg space-y-2">
              <p className="text-2xs font-mono text-fg-subtle uppercase">Observed Excerpt:</p>
              <p className="whitespace-pre-wrap">{activeCitation.content}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-border">
            {activeCitation.source_url ? (
              <a
                href={activeCitation.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 px-3 py-2 rounded text-xs font-semibold bg-surface-2 hover:bg-surface-3 text-fg border border-border transition-colors"
              >
                <span>Visit Primary Source</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="text-2xs font-mono text-fg-subtle block text-center">
                Persisted in ArthaSense Database
              </span>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
