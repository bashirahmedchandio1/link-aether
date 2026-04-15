"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  KeyboardEvent,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plus,
  Send,
  Trash2,
  Copy,
  Check,
  MessageSquare,
  ChevronLeft,
  Pencil,
  MoreHorizontal,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import toast from "react-hot-toast";

// ─── Types ────────────────────────────────────────────────────────────────────

type Role = "user" | "assistant";

interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "linkaethr_chat_conversations";

const DEMO_REPLIES = [
  "Great question! As your AI social media marketing assistant, I can help you craft compelling content, analyse engagement metrics, and build campaign strategies tailored to your audience. What would you like to tackle first?",
  "I can help you schedule posts across Instagram, Twitter/X, LinkedIn, and TikTok simultaneously. Just describe the content you want and I'll generate platform-optimised variations with appropriate hashtags and CTAs.",
  "For your campaign, I'd recommend a content mix of 40% educational, 30% entertaining, and 30% promotional. This ratio consistently outperforms pure promotional content by 3–4× in organic reach.",
  "Here's a suggested posting schedule for maximum engagement:\n\n**Instagram** — Tue/Thu/Sat at 9am & 6pm\n**Twitter/X** — Mon–Fri at 8am, 12pm & 5pm\n**LinkedIn** — Tue/Wed/Thu at 7am & 12pm\n\nWant me to set this up automatically?",
  "I've analysed your recent posts. Your video content gets **2.4×** more engagement than static images. I'd recommend shifting your content calendar to at least 60% short-form video. Shall I draft a 30-day video content plan?",
  "Your audience is most active between **6–9pm** on weekdays and **10am–1pm** on weekends. I can automatically reschedule your queued posts to align with these peak windows if you'd like.",
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function loadConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveConversations(convos: Conversation[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(convos));
}

function formatTime(ts: number) {
  const d = new Date(ts);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return d.toLocaleDateString([], { weekday: "short" });
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

// ─── Message Bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  message,
  isStreaming,
  userInitial,
}: {
  message: Message;
  isStreaming?: boolean;
  userInitial: string;
}) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";

  function copy() {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Render simple markdown: **bold**, `code`, code blocks
  function renderContent(text: string) {
    const parts: React.ReactNode[] = [];
    const codeBlockRe = /```[\w]*\n?([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRe.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <span key={lastIndex} dangerouslySetInnerHTML={{ __html: inlineFormat(text.slice(lastIndex, match.index)) }} />
        );
      }
      parts.push(
        <pre
          key={match.index}
          className="my-3 rounded-xl bg-gray-900 px-4 py-3 text-xs text-gray-100 overflow-x-auto font-mono leading-relaxed"
        >
          {match[1].trim()}
        </pre>
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(
        <span key={lastIndex} dangerouslySetInnerHTML={{ __html: inlineFormat(text.slice(lastIndex)) }} />
      );
    }

    return parts;
  }

  function inlineFormat(s: string) {
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, '<code class="rounded bg-black/10 px-1 py-0.5 text-xs font-mono">$1</code>')
      .replace(/\n/g, "<br />");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`group flex gap-3 px-4 py-2 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div className="shrink-0 mt-1">
        {isUser ? (
          <div className="size-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-md">
            {userInitial}
          </div>
        ) : (
          <div className="size-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md">
            <Sparkles className="size-4 text-white" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`relative rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-tr-sm shadow-lg shadow-indigo-500/20"
              : "bg-white border border-gray-100 text-gray-800 rounded-tl-sm shadow-sm"
          }`}
        >
          {renderContent(message.content)}

          {/* Streaming cursor */}
          {isStreaming && (
            <motion.span
              className="inline-block w-0.5 h-4 bg-current ml-0.5 align-middle"
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.6, repeat: Infinity }}
            />
          )}
        </div>

        {/* Actions + time */}
        <div className={`flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? "flex-row-reverse" : ""}`}>
          <span className="text-[11px] text-gray-400">{formatTime(message.createdAt)}</span>
          <button
            onClick={copy}
            className="flex items-center gap-1 text-[11px] text-gray-400 hover:text-gray-600 transition-colors"
          >
            {copied ? <Check className="size-3 text-green-500" /> : <Copy className="size-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Typing Indicator ─────────────────────────────────────────────────────────

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 4 }}
      className="flex gap-3 px-4 py-2"
    >
      <div className="size-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shrink-0 mt-1">
        <Sparkles className="size-4 text-white" />
      </div>
      <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-1.5">
        {[0, 0.15, 0.3].map((delay, i) => (
          <motion.span
            key={i}
            className="size-1.5 rounded-full bg-gray-400"
            animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 0.8, repeat: Infinity, delay, ease: "easeInOut" }}
          />
        ))}
      </div>
    </motion.div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

const SUGGESTIONS = [
  { emoji: "📅", text: "Build a 30-day content calendar for Instagram" },
  { emoji: "📈", text: "Analyse my campaign performance and suggest improvements" },
  { emoji: "✍️", text: "Write 5 engaging tweet variations about our product launch" },
  { emoji: "🎯", text: "Suggest the best posting times for my audience" },
];

function EmptyState({
  onSuggest,
  userName,
}: {
  onSuggest: (text: string) => void;
  userName: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="flex flex-col items-center justify-center h-full px-6 py-12 text-center"
    >
      <motion.div
        className="size-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/25 mb-6"
        animate={{ scale: [1, 1.04, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Sparkles className="size-8 text-white" />
      </motion.div>

      <h2 className="text-2xl font-bold text-gray-900 mb-1">
        How can I help, {userName}?
      </h2>
      <p className="text-gray-500 text-sm mb-10 max-w-sm">
        I'm your AI social media co-pilot. Ask me anything about content,
        campaigns, scheduling, or strategy.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.text}
            onClick={() => onSuggest(s.text)}
            className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4 text-left text-sm
              hover:border-indigo-300 hover:bg-indigo-50/40 hover:shadow-md transition-all group"
          >
            <span className="text-xl mt-0.5">{s.emoji}</span>
            <span className="text-gray-700 group-hover:text-indigo-700 font-medium leading-snug transition-colors">
              {s.text}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Sidebar Item ──────────────────────────────────────────────────────────────

function SidebarItem({
  convo,
  isActive,
  onSelect,
  onDelete,
}: {
  convo: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={`group relative flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-all ${
        isActive
          ? "bg-white/15 text-white"
          : "text-gray-400 hover:bg-white/8 hover:text-gray-200"
      }`}
      onClick={onSelect}
    >
      <MessageSquare className="size-4 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate leading-tight">{convo.title}</p>
        <p className="text-[10px] opacity-50 mt-0.5">{formatTime(convo.updatedAt)}</p>
      </div>

      {/* Actions */}
      <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => { e.stopPropagation(); setShowMenu((v) => !v); }}
          className="p-1 rounded-lg hover:bg-white/10"
        >
          <MoreHorizontal className="size-3.5" />
        </button>
      </div>

      {/* Dropdown */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 top-8 z-50 w-36 rounded-xl bg-gray-800 border border-white/10 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="flex items-center gap-2 w-full px-3 py-2.5 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
              onClick={() => { onDelete(); setShowMenu(false); }}
            >
              <Trash2 className="size-3.5" />
              Delete chat
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main ChatView ─────────────────────────────────────────────────────────────

export default function ChatView() {
  const { user } = useAuth();
  const userInitial = user?.email?.charAt(0).toUpperCase() ?? "U";
  const userName = user?.email?.split("@")[0] ?? "there";

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const streamTimeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Load from localStorage
  useEffect(() => {
    const saved = loadConversations();
    setConversations(saved);
    if (saved.length > 0) setActiveId(saved[0].id);
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (conversations.length > 0) saveConversations(conversations);
  }, [conversations]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, isThinking]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 160) + "px";
  }, [input]);

  const activeConvo = conversations.find((c) => c.id === activeId) ?? null;

  // ── Conversation management ─────────────────────────────────────────────────

  function newConversation() {
    const convo: Conversation = {
      id: uid(),
      title: "New chat",
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setConversations((prev) => [convo, ...prev]);
    setActiveId(convo.id);
    setInput("");
    textareaRef.current?.focus();
  }

  function deleteConversation(id: string) {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveConversations(next);
      return next;
    });
    if (activeId === id) {
      setActiveId(conversations.find((c) => c.id !== id)?.id ?? null);
    }
    toast.success("Chat deleted");
  }

  function updateConvo(
    id: string,
    updater: (c: Conversation) => Conversation
  ) {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updater(c) : c))
    );
  }

  // ── Simulated streaming reply ───────────────────────────────────────────────

  const simulateReply = useCallback(
    (convoId: string, replyText: string) => {
      const msgId = uid();
      const assistantMsg: Message = {
        id: msgId,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };

      // Add empty assistant message
      updateConvo(convoId, (c) => ({
        ...c,
        messages: [...c.messages, assistantMsg],
        updatedAt: Date.now(),
      }));

      setStreamingId(msgId);
      setIsThinking(false);

      const words = replyText.split(" ");
      let built = "";
      let i = 0;

      function streamNext() {
        if (i >= words.length) {
          setStreamingId(null);
          return;
        }
        const chunk = (i === 0 ? "" : " ") + words[i];
        built += chunk;
        const snapshot = built;

        updateConvo(convoId, (c) => ({
          ...c,
          messages: c.messages.map((m) =>
            m.id === msgId ? { ...m, content: snapshot } : m
          ),
          updatedAt: Date.now(),
        }));

        i++;
        // Variable speed — slightly faster for short words
        const delay = words[i - 1].length < 4 ? 28 : 45;
        const t = setTimeout(streamNext, delay);
        streamTimeouts.current.push(t);
      }

      const t = setTimeout(streamNext, 0);
      streamTimeouts.current.push(t);
    },
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ── Send message ─────────────────────────────────────────────────────────────

  async function sendMessage() {
    const text = input.trim();
    if (!text || isThinking || streamingId) return;

    // Clear pending timeouts
    streamTimeouts.current.forEach(clearTimeout);
    streamTimeouts.current = [];

    let convoId = activeId;

    // Create conversation if none exists
    if (!convoId) {
      const convo: Conversation = {
        id: uid(),
        title: text.slice(0, 40) + (text.length > 40 ? "…" : ""),
        messages: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setConversations((prev) => [convo, ...prev]);
      setActiveId(convo.id);
      convoId = convo.id;
    }

    const userMsg: Message = {
      id: uid(),
      role: "user",
      content: text,
      createdAt: Date.now(),
    };

    // If first message in this convo, set title from it
    const isFirstMsg = (conversations.find((c) => c.id === convoId)?.messages.length ?? 0) === 0;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === convoId
          ? {
              ...c,
              title: isFirstMsg
                ? text.slice(0, 40) + (text.length > 40 ? "…" : "")
                : c.title,
              messages: [...c.messages, userMsg],
              updatedAt: Date.now(),
            }
          : c
      )
    );

    setInput("");
    setIsThinking(true);

    // Pick a demo reply
    const reply = DEMO_REPLIES[Math.floor(Math.random() * DEMO_REPLIES.length)];

    // Simulate thinking delay (0.8–1.6s)
    const thinkDelay = 800 + Math.random() * 800;
    const t = setTimeout(() => {
      simulateReply(convoId!, reply);
    }, thinkDelay);
    streamTimeouts.current.push(t);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-50 overflow-hidden">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            key="sidebar"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 260, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="flex flex-col bg-gray-900 shrink-0 overflow-hidden border-r border-white/5"
          >
            {/* Sidebar header */}
            <div className="flex items-center justify-between px-4 h-14 border-b border-white/5 shrink-0">
              <div className="flex items-center gap-2">
                <div className="size-6 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <Sparkles className="size-3.5 text-white" />
                </div>
                <span className="text-sm font-semibold text-white">AI Chat</span>
              </div>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-white/8 transition-colors"
              >
                <ChevronLeft className="size-4" />
              </button>
            </div>

            {/* New chat */}
            <div className="px-3 py-3 shrink-0">
              <button
                onClick={newConversation}
                className="flex items-center gap-2 w-full rounded-xl border border-white/10 px-3 py-2.5 text-xs
                  font-medium text-gray-300 hover:bg-white/8 hover:text-white transition-all"
              >
                <Plus className="size-4" />
                New chat
              </button>
            </div>

            {/* Conversations list */}
            <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-0.5 scrollbar-hide">
              {conversations.length === 0 ? (
                <p className="text-center text-xs text-gray-600 mt-8 px-4">
                  Your conversations will appear here
                </p>
              ) : (
                conversations.map((convo) => (
                  <SidebarItem
                    key={convo.id}
                    convo={convo}
                    isActive={convo.id === activeId}
                    onSelect={() => setActiveId(convo.id)}
                    onDelete={() => deleteConversation(convo.id)}
                  />
                ))
              )}
            </div>

            {/* User section */}
            <div className="px-3 py-3 border-t border-white/5 shrink-0">
              <div className="flex items-center gap-2.5 px-2 py-1.5">
                <div className="size-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {userInitial}
                </div>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ── Main Area ───────────────────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0 bg-gray-50">

        {/* Top bar */}
        <div className="flex items-center gap-3 px-4 h-14 bg-white border-b border-gray-100 shrink-0">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Pencil className="size-4" />
            </button>
          )}
          {!sidebarOpen && (
            <button
              onClick={newConversation}
              className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <Plus className="size-4" />
            </button>
          )}
          <h1 className="text-sm font-semibold text-gray-900 truncate">
            {activeConvo ? activeConvo.title : "AI Assistant"}
          </h1>
          {activeConvo && (
            <button
              onClick={() => {
                if (activeConvo) deleteConversation(activeConvo.id);
              }}
              className="ml-auto p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {!activeConvo || activeConvo.messages.length === 0 ? (
            <EmptyState
              userName={userName}
              onSuggest={(text) => {
                setInput(text);
                textareaRef.current?.focus();
              }}
            />
          ) : (
            <div className="max-w-3xl mx-auto py-6 space-y-1">
              <AnimatePresence initial={false}>
                {activeConvo.messages.map((msg) => (
                  <MessageBubble
                    key={msg.id}
                    message={msg}
                    isStreaming={streamingId === msg.id}
                    userInitial={userInitial}
                  />
                ))}
              </AnimatePresence>

              <AnimatePresence>
                {isThinking && <TypingIndicator />}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input area */}
        <div className="px-4 py-4 bg-gray-50 shrink-0">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-end gap-3 bg-white rounded-2xl border border-gray-200 px-4 py-3
              shadow-sm focus-within:border-indigo-300 focus-within:shadow-md focus-within:shadow-indigo-500/5
              transition-all">
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message AI Assistant…"
                disabled={isThinking || !!streamingId}
                className="flex-1 resize-none bg-transparent text-sm text-gray-900 placeholder:text-gray-400
                  focus:outline-none leading-relaxed disabled:opacity-50 min-h-[24px] max-h-40"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isThinking || !!streamingId}
                className="size-9 rounded-xl flex items-center justify-center shrink-0 transition-all
                  bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25
                  hover:shadow-indigo-500/40 hover:scale-105 active:scale-95
                  disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none disabled:hover:scale-100"
              >
                <Send className="size-4" />
              </button>
            </div>
            <p className="text-center text-[11px] text-gray-400 mt-2">
              Press <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px] font-mono">Enter</kbd> to send ·{" "}
              <kbd className="px-1 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px] font-mono">Shift+Enter</kbd> for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
