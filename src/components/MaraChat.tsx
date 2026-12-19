import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, ArrowUp, CheckCircle2, RotateCcw, UserCheck } from 'lucide-react';
import { MARA_TYPING_DELAY_MS } from '../config/chatConfig.ts';
import type { ChatMessage } from '../types/nazrene.ts';
import { MaraAvatar } from './MaraAvatar.tsx';
import { EASE_OUT_EXPO } from './MotionPrimitives.tsx';

interface MaraChatProps {
  mode?: 'standard' | 'real_estate_demo';
  title?: string;
  subtitle?: string;
  starterPrompts?: string[];
  queuedPrompt?: { id: number; text: string } | null;
  compact?: boolean;
  typingDelayMs?: number;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
  onConversationUpdate?: (info: {
    conversationId: string | null;
    conversationToken: string | null;
    persistedToSupabase: boolean;
    leadCaptured: boolean;
    capturedLeadId: string | null;
    messageCount: number;
  }) => void;
  onHumanFollowUpRequested?: () => void;
}

const DEFAULT_STANDARD_PROMPTS = [
  'How can you help us manage incoming customer enquiries more calmly?',
  'We get a high volume of WhatsApp messages. What do you recommend?',
  'How does your lead management system keep customer details organised?',
  'Where should a growing team start with business process improvement?',
];

function getInitialGreeting(mode: 'standard' | 'real_estate_demo'): ChatMessage {
  return {
    id: 'mara-greeting',
    role: 'assistant',
    createdAt: new Date().toISOString(),
    content:
      mode === 'real_estate_demo'
        ? 'Hello, welcome to Crestline Lagos Properties. I am Mara, your property enquiry consultant powered by Nazrene AI. Which property or Lagos neighbourhood are you exploring today?'
        : 'Hello, I am Mara, the Business Solutions Consultant for Nazrene AI. Tell me a little about your business or the everyday enquiries your team handles, and I will help identify the most practical place to start.',
  };
}

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function MaraChat({
  mode = 'standard',
  title = 'Mara',
  subtitle = 'Business Solutions Consultant · Nazrene AI',
  starterPrompts = DEFAULT_STANDARD_PROMPTS,
  queuedPrompt = null,
  compact = false,
  typingDelayMs = MARA_TYPING_DELAY_MS,
  inputRef,
  onConversationUpdate,
  onHumanFollowUpRequested,
}: MaraChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [getInitialGreeting(mode)]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationToken, setConversationToken] = useState<string | null>(null);
  const [leadCaptured, setLeadCaptured] = useState(false);
  const [leadAction, setLeadAction] = useState<'created' | 'updated' | null>(null);
  const [capturedLeadId, setCapturedLeadId] = useState<string | null>(null);
  const [leadErrorMsg, setLeadErrorMsg] = useState<string | null>(null);
  const [persistedToSupabase, setPersistedToSupabase] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const internalTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const lastQueuedIdRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);
  const typingTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messageSeqRef = useRef(0);

  const hasUserMessages = messages.some((m) => m.role === 'user');

  function setTextareaRef(node: HTMLTextAreaElement | null) {
    internalTextareaRef.current = node;
    if (inputRef) {
      inputRef.current = node;
    }
  }

  function clearPendingTimer() {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }

  // Cleanup any in-flight request or typing timer on unmount
  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      clearPendingTimer();
      abortControllerRef.current?.abort();
    };
  }, []);

  // Scroll only inside the chat message container — never jump the outer page
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    if (hasUserMessages || isSending || errorMsg || leadErrorMsg) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isSending, errorMsg, leadErrorMsg, hasUserMessages]);

  async function waitRemainingPresentationDelay(startedAt: number, activeRequestId: number) {
    const safeDelay = Math.max(0, Number.isFinite(typingDelayMs) ? typingDelayMs : 0);
    const elapsed = Date.now() - startedAt;
    const remaining = Math.max(0, safeDelay - elapsed);
    if (remaining <= 0) return true;

    return new Promise<boolean>((resolve) => {
      clearPendingTimer();
      typingTimerRef.current = window.setTimeout(() => {
        typingTimerRef.current = null;
        resolve(requestIdRef.current === activeRequestId);
      }, remaining);
    });
  }

  async function sendMessage(textToSend: string) {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    // Duplicate guard: prevent re-sending the exact same text if it was just submitted while pending
    const lastMessage = messages[messages.length - 1];
    if (lastMessage?.role === 'user' && lastMessage.content.trim() === trimmed && isSending) {
      return;
    }

    clearPendingTimer();
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;
    const startedAt = Date.now();

    setErrorMsg(null);
    setLeadErrorMsg(null);

    messageSeqRef.current += 1;
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}-${messageSeqRef.current}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const updatedHistory = [...messages, userMessage];
    setMessages(updatedHistory);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: trimmed,
          mode,
          conversationId,
          conversationToken,
          history: updatedHistory
            .filter((m) => m.id !== 'mara-greeting')
            .slice(0, -1)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        conversationId?: string | null;
        conversationToken?: string | null;
        persistedToSupabase?: boolean;
        leadCaptured?: boolean;
        leadAction?: 'created' | 'updated' | 'unchanged' | null;
        capturedLeadId?: string | null;
        leadError?: string | null;
      };

      if (requestIdRef.current !== currentRequestId) return;

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'Mara could not process your message right now. Please try again.'
        );
      }

      // Pace only the presentation of the verified DeepSeek response
      const stillCurrent = await waitRemainingPresentationDelay(startedAt, currentRequestId);
      if (!stillCurrent || requestIdRef.current !== currentRequestId) return;

      messageSeqRef.current += 1;
      const assistantMessage: ChatMessage = {
        id: `mara-${Date.now()}-${messageSeqRef.current}`,
        role: 'assistant',
        content: data.reply,
        createdAt: new Date().toISOString(),
      };

      const nextMessages = [...updatedHistory, assistantMessage];
      setMessages(nextMessages);

      const nextConvId = data.conversationId ?? conversationId;
      const nextConvToken = data.conversationToken ?? conversationToken;
      const nextPersisted = Boolean(data.persistedToSupabase);
      const nextLeadCaptured = Boolean(data.leadCaptured) || (leadCaptured && !data.leadError);
      const nextLeadId = data.capturedLeadId ?? capturedLeadId;

      setConversationId(nextConvId);
      setConversationToken(nextConvToken);
      setPersistedToSupabase(nextPersisted);
      setLeadCaptured(nextLeadCaptured);
      if (data.leadAction === 'created' || data.leadAction === 'updated') {
        setLeadAction(data.leadAction);
      }
      if (data.capturedLeadId) setCapturedLeadId(data.capturedLeadId);
      if (data.leadError) setLeadErrorMsg(data.leadError);

      onConversationUpdate?.({
        conversationId: nextConvId,
        conversationToken: nextConvToken,
        persistedToSupabase: nextPersisted,
        leadCaptured: nextLeadCaptured,
        capturedLeadId: nextLeadId,
        messageCount: nextMessages.length,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (requestIdRef.current !== currentRequestId) return;
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach Mara right now. Check your connection and try again.';
      setErrorMsg(message);
    } finally {
      if (requestIdRef.current === currentRequestId) {
        clearPendingTimer();
        setIsSending(false);
      }
    }
  }

  useEffect(() => {
    if (queuedPrompt && queuedPrompt.id !== lastQueuedIdRef.current) {
      lastQueuedIdRef.current = queuedPrompt.id;
      void sendMessage(queuedPrompt.text);
    }
  });

  function handleReset() {
    requestIdRef.current += 1;
    clearPendingTimer();
    abortControllerRef.current?.abort();
    setIsSending(false);
    setMessages([getInitialGreeting(mode)]);
    setConversationId(null);
    setConversationToken(null);
    setLeadCaptured(false);
    setLeadAction(null);
    setCapturedLeadId(null);
    setLeadErrorMsg(null);
    setPersistedToSupabase(false);
    setErrorMsg(null);
    setInput('');
    onConversationUpdate?.({
      conversationId: null,
      conversationToken: null,
      persistedToSupabase: false,
      leadCaptured: false,
      capturedLeadId: null,
      messageCount: 1,
    });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isSending && input.trim()) {
        void sendMessage(input);
      }
    }
  }

  return (
    <div className="bg-[#FFFFFF] border border-[#DCD6CC] rounded-2xl overflow-hidden flex flex-col shadow-[0_24px_60px_-28px_rgba(36,36,33,0.22)]">
      {/* Studio Header with Mara Portrait */}
      <div className="px-5 sm:px-6 py-4 bg-[#242421] text-[#F8F5EF] flex items-center justify-between gap-4 border-b border-[#363631]">
        <div className="flex items-center gap-3.5 min-w-0">
          <MaraAvatar size="md" showAvailability />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[15px] font-extrabold tracking-tight text-[#F8F5EF] truncate">
                {title}
              </h3>
              <span className="text-[11px] font-semibold text-[#C6D1BC] hidden sm:inline">
                Available
              </span>
            </div>
            <p className="text-xs font-medium text-[#DCD6CC] mt-0.5 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onHumanFollowUpRequested && (
            <button
              type="button"
              onClick={onHumanFollowUpRequested}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#242421] bg-[#C6D1BC] hover:bg-[#F8F5EF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Human Follow-up</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            aria-label="Start a new conversation"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#EAE5DB] hover:text-[#FFFFFF] bg-[#32322E] hover:bg-[#3F3F3A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Conversation Stage */}
      <div
        ref={scrollContainerRef}
        className={`flex-1 overflow-y-auto px-4 sm:px-6 py-6 bg-[#F8F5EF]/70 scroll-smooth ${
          compact ? 'h-[390px]' : 'h-[460px] sm:h-[520px]'
        }`}
      >
        {!hasUserMessages && !isSending ? (
          <div className="min-h-full flex flex-col justify-between gap-6">
            {/* Welcoming Intro */}
            <div className="rounded-2xl bg-[#FFFFFF] border border-[#DCD6CC]/90 p-5 sm:p-6 shadow-[0_8px_24px_-20px_rgba(36,36,33,0.16)] space-y-4">
              <div className="flex items-center gap-4">
                <MaraAvatar size="lg" showAvailability />
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#B96850]">
                    {mode === 'real_estate_demo' ? 'Property Enquiry Consultant' : 'Nazrene AI'}
                  </p>
                  <p className="text-lg font-extrabold text-[#242421] leading-tight">
                    Speak directly with Mara
                  </p>
                  <p className="text-xs font-medium text-[#3B4732]">
                    Thoughtful answers grounded in your business needs
                  </p>
                </div>
              </div>

              <p className="text-[14px] sm:text-[15px] font-medium text-[#242421] leading-relaxed">
                {messages[0]?.content}
              </p>
            </div>

            {/* Suggested Starting Topics */}
            {starterPrompts.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3B4732] px-1">
                  Suggested questions
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isSending}
                      onClick={() => void sendMessage(prompt)}
                      className="text-left text-[13px] font-semibold px-4 py-3 rounded-xl border border-[#DCD6CC] bg-[#FFFFFF] text-[#242421] hover:border-[#B96850] hover:bg-[#FFFFFF] hover:shadow-sm transition-all duration-150 cursor-pointer disabled:opacity-50 leading-snug"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <AnimatePresence initial={false}>
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const time = formatMessageTime(msg.createdAt);
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="hidden sm:block mb-1">
                        <MaraAvatar size="xs" />
                      </div>
                    )}

                    <div
                      className={`max-w-[86%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-[14px] leading-relaxed whitespace-pre-wrap break-words ${
                        isUser
                          ? 'bg-[#242421] text-[#F8F5EF] rounded-br-sm shadow-[0_8px_20px_-14px_rgba(36,36,33,0.45)]'
                          : 'bg-[#FFFFFF] border border-[#DCD6CC] text-[#1D1D1A] rounded-bl-sm shadow-[0_8px_20px_-18px_rgba(36,36,33,0.18)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4 mb-1.5">
                        <span
                          className={`text-[11px] font-bold tracking-wide ${
                            isUser ? 'text-[#C6D1BC]' : 'text-[#B96850]'
                          }`}
                        >
                          {isUser ? 'You' : 'Mara'}
                        </span>
                        {time && (
                          <span
                            className={`text-[10px] font-medium tabular-nums ${
                              isUser ? 'text-[#DCD6CC]/75' : 'text-[#6B6B62]'
                            }`}
                          >
                            {time}
                          </span>
                        )}
                      </div>
                      <div className="font-medium">{msg.content}</div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Conversational Typing Indicator */}
            {isSending && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-end gap-2.5 justify-start"
                aria-live="polite"
              >
                <div className="hidden sm:block mb-1">
                  <MaraAvatar size="xs" />
                </div>
                <div className="bg-[#FFFFFF] border border-[#DCD6CC] rounded-2xl rounded-bl-sm px-4 py-3.5 shadow-[0_8px_20px_-18px_rgba(36,36,33,0.18)] flex items-center gap-3">
                  <span className="text-xs font-semibold text-[#3B4732]">
                    Mara is preparing a response
                  </span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        className="w-1.5 h-1.5 rounded-full bg-[#B96850]"
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                        transition={{
                          duration: 0.95,
                          repeat: Infinity,
                          delay: dot * 0.18,
                          ease: 'easeInOut',
                        }}
                      />
                    ))}
                  </span>
                </div>
              </motion.div>
            )}

            {errorMsg && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="flex items-start gap-3 p-4 rounded-xl bg-[#FFFFFF] border border-[#B96850] text-xs text-[#242421]"
              >
                <AlertCircle className="w-4 h-4 text-[#B96850] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-[#B96850]">Unable to deliver response</p>
                  <p className="leading-relaxed font-medium text-[#262622]">{errorMsg}</p>
                </div>
              </motion.div>
            )}

            {leadErrorMsg && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="flex items-start gap-3 p-4 rounded-xl bg-[#FFFFFF] border border-[#B96850] text-xs text-[#242421]"
              >
                <AlertCircle className="w-4 h-4 text-[#B96850] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold text-[#B96850]">Enquiry Registration Issue</p>
                  <p className="leading-relaxed font-medium text-[#262622]">{leadErrorMsg}</p>
                </div>
              </motion.div>
            )}

            {leadCaptured && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between gap-2.5 p-3.5 rounded-xl bg-[#FFFFFF] border border-[#A7B29B] text-xs font-semibold text-[#242421]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="w-4 h-4 text-[#3B4732] shrink-0" />
                  <span>
                    Enquiry details {leadAction === 'updated' ? 'updated' : 'registered'}
                    {persistedToSupabase ? ' and saved' : ''}.
                  </span>
                </div>
                {capturedLeadId && (
                  <span className="font-mono text-[11px] text-[#3B4732] shrink-0">
                    #{capturedLeadId.slice(0, 8)}
                  </span>
                )}
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Refined Multi-Line Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="p-3.5 sm:p-4 border-t border-[#DCD6CC] bg-[#FFFFFF] space-y-2"
      >
        <div className="flex items-end gap-2.5 rounded-2xl border border-[#DCD6CC] bg-[#F8F5EF] px-3.5 py-2.5 focus-within:bg-[#FFFFFF] focus-within:border-[#B96850] focus-within:ring-2 focus-within:ring-[#B96850]/18 transition-all">
          <label htmlFor={`mara-input-${mode}`} className="sr-only">
            Message Mara
          </label>
          <textarea
            ref={setTextareaRef}
            id={`mara-input-${mode}`}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell Mara about your business, enquiries, or daily operations..."
            maxLength={2000}
            disabled={isSending}
            className="flex-1 min-w-0 resize-none bg-transparent text-[14px] font-medium text-[#1D1D1A] placeholder:text-[#66665E] focus:outline-none leading-relaxed disabled:opacity-70"
          />
          <button
            type="submit"
            disabled={isSending || !input.trim()}
            aria-label="Send message to Mara"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#B96850] hover:bg-[#A3553E] disabled:bg-[#DCD6CC] text-[#FFFFFF] transition-all duration-150 hover:-translate-y-0.5 disabled:hover:translate-y-0 shrink-0 cursor-pointer disabled:cursor-not-allowed mb-0.5"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-between px-1 text-[11px] font-medium text-[#5A5A52]">
          <span>Press Enter to send · Shift+Enter for a new line</span>
          <span className="hidden sm:inline">Replies saved during your session</span>
        </div>
      </form>
    </div>
  );
}
