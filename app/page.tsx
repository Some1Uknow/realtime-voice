import Link from "next/link";
import Image from "next/image";
import { MessageCircle, Upload, Send, LogIn, UserPlus } from "lucide-react";
import ThemeToggle from "../components/theme-toggle";
import { Button } from "../components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-[100svh] bg-background text-foreground relative overflow-hidden">
      {/* Top controls */}
      <div className="absolute left-4 top-4 flex items-center gap-2">
        <ThemeToggle />
      </div>
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <Button
          asChild
          className="rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30"
        >
          <Link href="/chat" aria-label="Log in">
            <LogIn className="h-4 w-4 mr-2" />
            {"Log in"}
          </Link>
        </Button>
        <Button
          asChild
          className="rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30"
        >
          <Link href="/chat" aria-label="Sign up">
            <UserPlus className="h-4 w-4 mr-2" />
            {"Sign up"}
          </Link>
        </Button>
      </div>

      {/* Centered hero */}
      <section className="container mx-auto px-6 pt-28 md:pt-36">
        <div className="flex flex-col items-center text-center gap-6">
          {/* Theme-aware brand image */}
          <div className="flex items-center gap-3">
            {/* Light mode logo */}
            <Image
              src="https://uncensored.ai/lovable-uploads/20ad3f36-015d-4a0b-a9cb-eebddaf76750.png"
              alt="Uncensored AI brand (light)"
              width={520}
              height={110}
              priority
              className="block dark:hidden h-12 w-auto md:h-16 object-contain drop-shadow-[0_0_12px_rgba(34,211,238,0.25)]"
            />
            {/* Dark mode logo */}
            <Image
              src="https://uncensored.ai/lovable-uploads/176b9413-7402-4864-a1a3-d82814d968f2.png"
              alt="Uncensored AI brand (dark)"
              width={520}
              height={110}
              priority
              className="hidden dark:block h-12 w-auto md:h-16 object-contain drop-shadow-[0_0_24px_rgba(34,211,238,0.40)]"
            />
          </div>
          <p className="text-2xl md:text-3xl font-semibold text-cyan-600 dark:text-cyan-400 drop-shadow-[0_0_18px_rgba(34,211,238,0.35)]">
            {"Look Into It."}
          </p>

          {/* Glowing input */}
          <form
            className="w-full max-w-3xl"
            // onSubmit={(e) => {
            //   e.preventDefault();
            //   window.location.href = "/chat";
            // }}
          >
            <div
              className="relative rounded-full p-[2px]"
              style={{
                boxShadow:
                  "0 0 0 2px rgba(34,211,238,0.8), 0 0 24px rgba(34,211,238,0.35)",
                borderRadius: "9999px",
              }}
            >
              <div className="flex items-center gap-3 rounded-full bg-white/80 dark:bg-zinc-900/60 backdrop-blur px-5 py-4">
                <MessageCircle className="h-5 w-5 text-cyan-600 dark:text-cyan-300" />
                <input
                  type="text"
                  placeholder="Ask Me Anything..."
                  className="flex-1 bg-transparent outline-none text-zinc-900 dark:text-zinc-200 placeholder:text-zinc-500"
                  aria-label="Ask input"
                  defaultValue=""
                />
                <button
                  type="button"
                  className="text-cyan-700 dark:text-cyan-300 hover:text-cyan-800 dark:hover:text-cyan-200 p-2 rounded-full hover:bg-cyan-500/10"
                  aria-label="Upload"
                >
                  <Upload className="h-5 w-5" />
                </button>
                <button
                  type="submit"
                  className="text-cyan-700 dark:text-cyan-300 hover:text-cyan-800 dark:hover:text-cyan-200 p-2 rounded-full hover:bg-cyan-500/10"
                  aria-label="Send"
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 mt-24 md:mt-28 pb-10">
        <div className="flex flex-col items-center gap-4 text-zinc-600 dark:text-zinc-400">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <span>What is uAI</span>
            <span>Legal Disclaimer</span>
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Cookie Policy</span>
            <span>Careers</span>
          </div>
          <a
            href="mailto:contact@uncensored.ai"
            className="text-cyan-700 dark:text-cyan-300 hover:opacity-80"
          >
            contact@uncensored.ai
          </a>
          <p className="text-xs text-zinc-500 dark:text-zinc-600">
            © 2025 Uncensored AI Inc.
          </p>
        </div>
      </footer>
    </main>
  );
}
