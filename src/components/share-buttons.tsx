import { useState } from "react";
import { LinkIcon, CheckIcon } from "lucide-react";

export function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const enc = (s: string) => encodeURIComponent(s);
  const t = enc(title);
  const u = enc(url);

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch {}
  };

  const btn = "inline-flex items-center justify-center h-9 w-9 rounded-full border border-border bg-background hover:bg-accent transition-colors";

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground me-1">شارك:</span>
      <a className={btn} aria-label="واتساب" href={`https://wa.me/?text=${t}%20${u}`} target="_blank" rel="noopener noreferrer">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0-1.3-.5-2.4-1.5c-.9-.8-1.5-1.8-1.7-2.1s0-.5.1-.6c.1-.1.3-.4.4-.5.1-.2.2-.3.3-.5s.1-.4 0-.5c0-.2-.7-1.6-.9-2.2s-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1.1 1-1.1 2.5 1.1 2.9 1.3 3.1c.2.2 2.2 3.3 5.3 4.6.7.3 1.3.5 1.8.6.7.2 1.4.2 2 .1.6-.1 1.8-.7 2.1-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4zM12 2C6.5 2 2 6.5 2 12c0 1.9.5 3.7 1.5 5.3L2 22l4.9-1.3c1.5.8 3.3 1.3 5.1 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2zm0 18.3c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3.2.8.8-3.1-.2-.3c-.9-1.4-1.3-3-1.3-4.6C3.4 7.5 7.3 3.6 12 3.6s8.6 3.9 8.6 8.6-3.9 8.1-8.6 8.1z"/></svg>
      </a>
      <a className={btn} aria-label="تويتر/X" href={`https://twitter.com/intent/tweet?text=${t}&url=${u}`} target="_blank" rel="noopener noreferrer">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2H21l-6.52 7.451L22.5 22h-6.98l-5.47-6.85L3.7 22H1l7-8L1.5 2H8.6l4.94 6.32L18.244 2Zm-1.22 18h1.85L7.06 4H5.1l11.925 16Z"/></svg>
      </a>
      <a className={btn} aria-label="فيسبوك" href={`https://www.facebook.com/sharer/sharer.php?u=${u}`} target="_blank" rel="noopener noreferrer">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06C2 17 5.66 21.13 10.44 22v-7.03H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.9 3.77-3.9 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.87h2.77l-.44 2.9h-2.33V22C18.34 21.13 22 17 22 12.06Z"/></svg>
      </a>
      <button className={btn} aria-label="نسخ الرابط" onClick={copy}>
        {copied ? <CheckIcon className="h-4 w-4 text-primary" /> : <LinkIcon className="h-4 w-4" />}
      </button>
    </div>
  );
}
