'use client';

import { Fragment, useEffect, useRef, useState, type FormEvent } from 'react';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  timestamp?: string;
  toolsUsed?: string[];
}

const QUICK_PROMPTS = [
  'Kapan ibadah Minggu?',
  'Apa pengumuman terbaru?',
  'Siapa pelayan firman minggu ini?',
  'Apa kegiatan gereja berikutnya?',
  'Di mana alamat Gereja Imanuel?',
] as const;

const INITIAL_GREETING: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Shalom. Saya Imanuel AI Assistant. Silakan ajukan pertanyaan mengenai jadwal ibadah, pelayan firman minggu ini, pengumuman aktif, kegiatan, profil Gereja Imanuel Kota Gorontalo, atau pertanyaan umum seputar iman Kristen dan Alkitab.',
};

function getNowWitaClock(): string {
  return (
    new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    })
      .format(new Date())
      .replace(':', '.') + ' WITA'
  );
}

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function FormattedResponse({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);

  return (
    <div className="flex flex-col gap-gutter-xs">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <div key={idx} className="h-gutter-xs" aria-hidden="true" />;
        }
        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={idx} className="flex gap-gutter-xs pl-gutter-xs">
              <span aria-hidden="true">•</span>
              <span>{renderInlineBold(line.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export function AssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const threadEndRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(0);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, isLoading]);

  async function sendMessage(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || isLoading) return;

    setErrorMessage(null);
    nextIdRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${nextIdRef.current}`,
      role: 'user',
      text: question,
      timestamp: getNowWitaClock(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question }),
      });

      const data = (await res.json()) as {
        response?: string;
        toolsUsed?: string[];
        error?: string;
      };

      if (!res.ok || !data.response) {
        setErrorMessage(
          data.error ||
          'Maaf, asisten belum dapat memproses pertanyaan Anda saat ini.'
        );
        return;
      }

      nextIdRef.current += 1;
      const assistantMsg: ChatMessage = {
        id: `a-${nextIdRef.current}`,
        role: 'assistant',
        text: data.response,
        timestamp: getNowWitaClock(),
        toolsUsed: Array.isArray(data.toolsUsed) ? data.toolsUsed : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setErrorMessage(
        'Koneksi ke server gagal. Periksa jaringan Anda dan coba kirim ulang.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleClearSession() {
    setMessages([INITIAL_GREETING]);
    setErrorMessage(null);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left Sidebar: Quick Prompts & Guardrails */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-lg min-w-0">
        <div className="bg-surface-container-low border-4 border-double border-primary p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm border-b border-primary pb-gutter-xs">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M4 5h16v11H8l-4 4V5z" />
              <path d="M8 10h8M8 13h5" />
            </svg>
            <h1 className="font-headline text-headline-md text-on-surface">
              Imanuel AI Assistant
            </h1>
          </div>

          <p className="font-body text-body-sm text-on-surface-variant text-pretty">
            Asisten digital berbasis teks untuk menjawab informasi profil, jadwal ibadah, pelayanan mingguan, pengumuman, kegiatan gereja langsung dari database, serta pertanyaan keagamaan Kristen dan Alkitab.
          </p>

          <ul className="border-t border-outline-variant pt-gutter-sm flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
            <li>• Tidak memerlukan login</li>
            <li>• Tidak menyimpan riwayat percakapan</li>
            <li>• Tidak menggantikan konseling pendeta</li>
            <li>• Tidak menjawab topik di luar gereja &amp; iman Kristen</li>
          </ul>
        </div>

        {/* Quick Prompts (5 from PRD) */}
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md uppercase tracking-widest text-on-surface border-b-2 border-primary pb-gutter-xs">
            Contoh Pertanyaan Cepat
          </span>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isLoading}
              onClick={() => void sendMessage(prompt)}
              className="text-left min-h-[44px] bg-surface-container-low border border-dashed border-primary px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface hover:bg-primary hover:text-on-primary disabled:opacity-60 transition-colors duration-150"
            >
              &ldquo;{prompt}&rdquo;
            </button>
          ))}
        </div>
      </aside>

      {/* Right Chat Thread & Input */}
      <section
        aria-label="Sesi Percakapan Imanuel AI Assistant"
        className="lg:col-span-8 border-2 border-primary bg-surface-container-lowest flex flex-col justify-between min-h-[540px] min-w-0"
      >
        {/* Chat Header */}
        <div className="border-b-2 border-primary bg-surface-container-low px-gutter-md md:px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md uppercase tracking-wider text-on-surface">
            SESI PERCAKAPAN TEKS • DATABASE GROUNDED
          </span>
          <div className="flex items-center gap-gutter-sm">
            {messages.length > 1 && (
              <button
                type="button"
                onClick={handleClearSession}
                disabled={isLoading}
                className="min-h-[44px] px-gutter-sm py-gutter-xs border border-primary bg-surface text-on-surface font-label text-label-sm uppercase hover:bg-primary hover:text-on-primary disabled:opacity-60 transition-colors duration-150"
              >
                Reset Sesi
              </button>
            )}
            <span
              className={`font-label text-label-sm uppercase px-gutter-xs py-gutter-xs ${isLoading
                  ? 'bg-warning-container text-on-warning-container'
                  : 'bg-success-container text-on-success-container'
                }`}
            >
              {isLoading ? 'Memproses...' : 'Siap Melayani'}
            </span>
          </div>
        </div>

        {/* Chat Messages */}
        <div
          aria-live="polite"
          className="p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-lg flex-1 max-h-[560px] overflow-y-auto"
        >
          {messages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex flex-col items-end gap-gutter-xs">
                <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                  Anda{msg.timestamp ? ` • ${msg.timestamp}` : ''}
                </span>
                <div className="border border-primary bg-primary text-on-primary p-gutter-md font-body text-body-md max-w-md break-words">
                  {msg.text}
                </div>
              </div>
            ) : (
              <div
                key={msg.id}
                className="flex flex-col gap-gutter-xs max-w-prose"
              >
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant tabular-nums">
                    Imanuel AI Assistant
                    {msg.timestamp ? ` • ${msg.timestamp}` : ''}
                  </span>
                  {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                    <span className="font-label text-label-sm uppercase px-gutter-xs bg-surface-container text-on-surface-variant border border-outline-variant">
                      Sumber: Database Gereja
                    </span>
                  )}
                </div>
                <div className="border border-primary bg-surface p-gutter-md font-body text-body-md text-on-surface break-words">
                  <FormattedResponse text={msg.text} />
                </div>
              </div>
            )
          )}

          {isLoading && (
            <div className="flex flex-col gap-gutter-xs max-w-prose">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Imanuel AI Assistant
              </span>
              <div className="border border-dashed border-primary bg-surface-container-low p-gutter-md font-body text-body-sm text-on-surface-variant">
                Sedang memeriksa data gereja dan menyusun jawaban...
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="border border-error bg-error-container text-on-error-container p-gutter-md font-body text-body-sm"
            >
              {errorMessage}
            </div>
          )}

          <div ref={threadEndRef} />
        </div>

        {/* Chat Input Form */}
        <form
          onSubmit={handleSubmit}
          className="border-t-2 border-primary bg-surface-container-low p-gutter-md flex flex-col sm:flex-row gap-gutter-sm"
        >
          <label htmlFor="chat-input" className="sr-only">
            Tulis pertanyaan Anda tentang gereja, iman Kristen, atau Alkitab
          </label>
          <input
            id="chat-input"
            type="text"
            value={input}
            maxLength={1000}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tulis pertanyaan tentang Gereja Imanuel, iman Kristen, atau Alkitab..."
            className="flex-1 min-h-[44px] px-gutter-md py-gutter-sm bg-surface-container-lowest text-on-surface border border-primary font-body text-body-md placeholder:text-outline"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-primary font-label text-label-lg uppercase tracking-wider hover:bg-surface hover:text-on-surface disabled:opacity-50 transition-colors duration-150"
          >
            {isLoading ? 'Mengirim...' : 'Kirim Pertanyaan'}
          </button>
        </form>
      </section>
    </div>
  );
}
