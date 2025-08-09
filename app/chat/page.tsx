"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, History, Upload, Send, MessageCircle, Mic } from "lucide-react";
import { cn } from "../../lib/utils";
import ThemeToggle from "../../components/theme-toggle";
import { Button } from "../../components/ui/button";
import useVoiceChat from "../../hooks/useVoiceChat";
import VoiceUI from "../../components/VoiceUI";

type ChatRole = "user" | "assistant";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

const initialMessages: ChatMessage[] = [
  {
    id: "m1",
    role: "assistant",
    content: "Welcome to Uncensored AI. How can I help you today?",
  },
];

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [value, setValue] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const [isVoiceUIVisible, setVoiceUIVisible] = useState(false);

  const {
    isListening,
    isSpeaking,
    transcript,
    response,
    error,
    isSupported,
    startVoiceChat,
    stopVoiceChat,
  } = useVoiceChat({
    onTranscript: (newTranscript) => {
      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: newTranscript,
      };
      setMessages((prev) => [...prev, userMessage]);
    },
    onResponse: (newResponse) => {
      const botMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: newResponse,
      };
      setMessages((prev) => [...prev, botMessage]);
    },
    onError: (err) => {
      console.error("Voice chat error:", err);
      // Optionally display the error in the chat
    },
  });

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function sendMessage() {
    const text = value.trim();
    if (!text) return;
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };
    setMessages((prev) => [...prev, userMessage]);
    setValue("");

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      if (!res.ok) throw new Error("API Error");
      const data = await res.json();
      const botMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.message,
      };
      setMessages((prev) => [...prev, botMessage]);
    } catch (e) {
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "Sorry, I couldn't get a response. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
  }

  const handleToggleListen = () => {
    if (isListening) {
      stopVoiceChat();
    } else {
      startVoiceChat();
    }
  };

  return (
    <>
      <div className="grid min-h-[100svh] bg-background text-foreground grid-cols-1 md:grid-cols-[280px_1fr]">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col border-r border-border bg-background">
          <div className="p-4 border-b border-border flex items-center gap-2">
            <Button
              asChild
              className="w-full bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold shadow-[0_0_20px_rgba(34,211,238,0.35)] hover:opacity-90"
            >
              <Link href="/chat">
                <Plus className="h-4 w-4 mr-2" />
                {"New Chat"}
              </Link>
            </Button>
          </div>
          <div className="p-4 text-sm text-zinc-600 dark:text-zinc-400">
            Previous Chats
          </div>
          <div className="px-4 pb-4 text-xs text-zinc-500 dark:text-zinc-600">
            <span className="hover:text-zinc-700 dark:hover:text-zinc-400 cursor-pointer">
              Sign in to save chat history
            </span>
          </div>
          <div className="mt-auto p-4 border-t border-border">
            <Button
              variant="ghost"
              className="w-full justify-start text-zinc-600 dark:text-zinc-400 hover:text-cyan-700 dark:hover:text-cyan-300 hover:bg-cyan-500/10"
            >
              <History className="h-4 w-4 mr-2" />
              {"Clear history"}
            </Button>
          </div>
        </aside>

        {/* Main area */}
        <section className="flex flex-col min-h-[100svh]">
          {/* Top bar */}
          <header className="h-14 border-b border-border bg-background/80 backdrop-blur sticky top-0 z-10">
            <div className="h-full max-w-5xl mx-auto px-4 flex items-center justify-between">
              <div className="md:hidden">
                <Button
                  asChild
                  variant="ghost"
                  size="icon"
                  className="rounded-full text-cyan-700 dark:text-cyan-300"
                >
                  <Link href="/">
                    <Plus className="h-5 w-5" />
                    <span className="sr-only">New chat</span>
                  </Link>
                </Button>
              </div>
              <div className="flex-1 flex items-center justify-center">
                {/* Theme-aware wordmark */}
                <div className="flex items-center">
                  <Image
                    src="https://uncensored.ai/lovable-uploads/20ad3f36-015d-4a0b-a9cb-eebddaf76750.png"
                    alt="Uncensored AI (light)"
                    width={180}
                    height={42}
                    priority
                    className="block dark:hidden h-8 w-auto object-contain"
                  />
                  <Image
                    src="https://uncensored.ai/lovable-uploads/176b9413-7402-4864-a1a3-d82814d968f2.png"
                    alt="Uncensored AI (dark)"
                    width={180}
                    height={42}
                    priority
                    className="hidden dark:block h-8 w-auto object-contain"
                  />
                </div>
              </div>
              <ThemeToggle />
            </div>
          </header>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6 overflow-y-auto"
          >
            <div className="space-y-6">
              {messages.map((m) => (
                <ChatBubble key={m.id} role={m.role} content={m.content} />
              ))}
            </div>
          </div>

          {/* Bottom glow input */}
          <div className="sticky bottom-0 bg-gradient-to-t from-white via-white to-transparent dark:from-black dark:via-black pt-4">
            <div className="max-w-3xl mx-auto w-full px-4 md:px-6 pb-6">
              <div
                className="relative rounded-full p-[2px]"
                style={{
                  boxShadow:
                    "0 0 0 2px rgba(34,211,238,0.85), 0 0 28px rgba(34,211,238,0.4)",
                  borderRadius: "9999px",
                }}
              >
                <div className="flex items-center gap-3 rounded-full bg-white/85 dark:bg-zinc-900/70 backdrop-blur px-5 py-4">
                  <MessageCircle className="h-5 w-5 text-cyan-700 dark:text-cyan-300" />
                  <textarea
                    rows={1}
                    className="flex-1 resize-none bg-transparent outline-none text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-500 max-h-40"
                    placeholder="Ask me anything..."
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                  />
                  <button
                    className="text-cyan-700 dark:text-cyan-300 hover:text-cyan-800 dark:hover:text-cyan-200 p-2 rounded-full hover:bg-cyan-500/10"
                    aria-label="Upload"
                  >
                    <Upload className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setVoiceUIVisible(true)}
                    className="text-cyan-700 dark:text-cyan-300 hover:text-cyan-800 dark:hover:text-cyan-200 p-2 rounded-full hover:bg-cyan-500/10"
                    aria-label="Voice chat"
                    disabled={!isSupported}
                  >
                    <Mic className="h-5 w-5" />
                  </button>
                  <button
                    onClick={sendMessage}
                    className={cn(
                      "p-2 rounded-full",
                      value.trim()
                        ? "bg-cyan-500/20 text-cyan-900 dark:text-cyan-100 hover:bg-cyan-500/30"
                        : "text-cyan-700 dark:text-cyan-300 hover:text-cyan-800 dark:hover:text-cyan-200 hover:bg-cyan-500/10"
                    )}
                    aria-label="Send"
                    disabled={!value.trim()}
                  >
                    <Send className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <p className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-600">
                {isSupported ? "Voice chat is available." : "Voice chat is not supported in your browser."}
              </p>
            </div>
          </div>
        </section>
      </div>
      {isVoiceUIVisible && (
        <VoiceUI
          isListening={isListening}
          isSpeaking={isSpeaking}
          error={error}
          onClose={() => {
            stopVoiceChat();
            setVoiceUIVisible(false);
          }}
          onToggleListen={handleToggleListen}
        />
      )}
    </>
  );
}

function ChatBubble({
  role = "assistant",
  content = "Placeholder message",
}: {
  role?: ChatRole;
  content?: string;
}) {
  const isUser = role === "user";
  return (
    <div
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div className={cn("max-w-[85%] md:max-w-[75%]")}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-2">
            {/* Light logo on light BG */}
            <Image
              src="https://uncensored.ai/lovable-uploads/20ad3f36-015d-4a0b-a9cb-eebddaf76750.png"
              alt="Assistant"
              width={22}
              height={22}
              className="block dark:hidden h-5 w-auto object-contain"
            />
            {/* Dark logo on dark BG */}
            <Image
              src="https://uncensored.ai/lovable-uploads/176b9413-7402-4864-a1a3-d82814d968f2.png"
              alt="Assistant"
              width={22}
              height={22}
              className="hidden dark:block h-5 w-auto object-contain"
            />
          </div>
        )}
        <div
          className={cn(
            "whitespace-pre-wrap text-sm leading-6",
            isUser
              ? "rounded-2xl px-4 py-3 bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-100 border border-cyan-500/30 shadow-[0_0_14px_rgba(34,211,238,0.20)]"
              : "px-0 py-0 text-foreground" // assistant: no bg or border
          )}
          role="group"
          aria-label={isUser ? "User message" : "Assistant message"}
        >
          {content}
        </div>
      </div>
    </div>
  );
}
