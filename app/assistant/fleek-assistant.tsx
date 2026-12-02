"use client";

import { ArrowUp, ChevronLeft, ShoppingCart, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cartProductPath, checkoutCartInput, checkoutPath } from "../../mcp/cart-input";
import type { BundleCard } from "../../mcp/catalog";
import { addPreviewBundle, changePreviewBundleCount, previewCartLines, removePreviewBundle, usePreviewCart } from "../preview-cart";
import { BundleCarousel } from "./bundle-carousel";
import { CartPanel } from "./cart-panel";
import { readChatStream } from "./chat-stream";
import "./fleek-assistant.css";

const examples = [
  "20 Grade A leather jackets under £20 each",
  "Find Y2K tops for a shop in the UK",
  "Show me floral dresses for a garden party",
];
const launcherPrompt = "Find your next bundle";
const maxPromptLength = 1200;
const maxHistoryLength = 20;
const maxRecentOffers = 4;
const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

type ChatPane = { kind: "conversation" } | { kind: "offer"; bundle: BundleCard } | { kind: "cart" };

type Message = {
  id: number;
  role: "user" | "assistant";
  content: string;
  bundles?: BundleCard[];
  error?: string;
};

function recentOffers(history: Message[]) {
  const offers = new Map<string, Pick<BundleCard, "listingId" | "offerId" | "title">>();
  for (const message of history.toReversed()) {
    if (message.error) continue;
    for (const { listingId, offerId, title } of message.bundles ?? []) {
      if (offers.has(offerId)) continue;
      offers.set(offerId, { listingId, offerId, title });
      if (offers.size === maxRecentOffers) return [...offers.values()];
    }
  }
  return [...offers.values()];
}

export function FleekAssistant() {
  const [mode, setMode] = useState<"collapsed" | "expanded" | "chat">("collapsed");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [pending, setPending] = useState(false);
  const [pane, setPane] = useState<ChatPane>({ kind: "conversation" });
  const [cartNotice, setCartNotice] = useState("");
  const cartLines = previewCartLines(usePreviewCart());
  const cartCount = cartLines.reduce((count, line) => count + line.bundles, 0);
  const checkout = checkoutCartInput.safeParse(cartLines.map(({ lotId, offerId, bundles }) => ({ listingId: lotId, offerId, bundles })));
  const checkoutHref = checkout.success ? checkoutPath(checkout.data) : undefined;
  const launcherContainer = useRef<HTMLDivElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const launcherInput = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const secondaryPane = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const inFlight = useRef<AbortController | null>(null);
  const brief = useRef<unknown>(undefined);
  const nextMessage = useRef(0);
  const followTranscript = useRef(true);
  const open = mode === "chat";
  const expanded = mode === "expanded";

  useEffect(() => () => inFlight.current?.abort(), []);

  useEffect(() => {
    if (!expanded) return;

    function dismissLauncher() {
      setMode((current) => current === "expanded" ? "collapsed" : current);
    }

    function dismissOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !launcherContainer.current?.contains(event.target)) {
        dismissLauncher();
      }
    }

    document.addEventListener("pointerdown", dismissOnOutsidePress);
    window.addEventListener("blur", dismissLauncher);
    return () => {
      document.removeEventListener("pointerdown", dismissOnOutsidePress);
      window.removeEventListener("blur", dismissLauncher);
    };
  }, [expanded]);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (mode === "collapsed" || !viewport || !window.matchMedia("(max-width: 640px)").matches) return;

    const surfaces = [launcherContainer.current, dialog.current];
    function alignAboveKeyboard() {
      if (!viewport) return;
      const inset = Math.max(0, document.documentElement.clientHeight - viewport.height - viewport.offsetTop);
      for (const surface of surfaces) surface?.style.setProperty("--ask-keyboard-inset", `${Math.round(inset)}px`);
    }

    viewport.addEventListener("resize", alignAboveKeyboard);
    viewport.addEventListener("scroll", alignAboveKeyboard);
    alignAboveKeyboard();
    return () => {
      viewport.removeEventListener("resize", alignAboveKeyboard);
      viewport.removeEventListener("scroll", alignAboveKeyboard);
      for (const surface of surfaces) surface?.style.removeProperty("--ask-keyboard-inset");
    };
  }, [mode]);

  useEffect(() => {
    const log = transcript.current;
    if (open && pane.kind === "conversation" && log && followTranscript.current) log.scrollTop = log.scrollHeight;
  }, [messages, open, pending, pane.kind]);

  useEffect(() => {
    if (open && pane.kind !== "conversation") secondaryPane.current?.focus({ preventScroll: true });
  }, [open, pane.kind]);

  function collapseLauncher() {
    setMode("collapsed");
    launcher.current?.focus({ preventScroll: true });
  }

  function toggleLauncher() {
    if (expanded) {
      collapseLauncher();
      return;
    }
    // Commit the editable field during the tap so mobile browsers can open the keyboard.
    flushSync(() => setMode("expanded"));
    launcherInput.current?.focus({ preventScroll: true });
  }

  function openChat() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    followTranscript.current = true;
    if (window.matchMedia("(max-width: 640px)").matches) {
      panel.showModal();
    } else {
      panel.show();
      composer.current?.focus({ preventScroll: true });
    }
    setMode("chat");
    send(draft);
  }

  function openPane(next: Exclude<ChatPane, { kind: "conversation" }>) {
    if (pane.kind === "conversation" && document.activeElement instanceof HTMLElement) {
      returnFocus.current = document.activeElement;
    }
    setCartNotice("");
    setPane(next);
  }

  function backToChat() {
    setPane({ kind: "conversation" });
    requestAnimationFrame(() => returnFocus.current?.focus({ preventScroll: true }));
  }

  function addOffer(bundle: BundleCard) {
    try {
      const error = addPreviewBundle({
        lotId: bundle.listingId, offerId: bundle.offerId, title: bundle.title,
        image: bundle.image, pieces: bundle.quantity, stock: bundle.stock, price: bundle.totalPrice,
      });
      if (error) setCartNotice(error);
      else openPane({ kind: "cart" });
    } catch {
      setCartNotice("Couldn’t update your cart. Try again.");
    }
  }

  function changeOfferQuantity(key: string, change: -1 | 1) {
    try {
      changePreviewBundleCount(key, change);
      setCartNotice("");
    } catch {
      setCartNotice("Couldn’t update your cart. Try again.");
    }
  }

  function removeOffer(key: string) {
    try {
      removePreviewBundle(key);
      setCartNotice("Bundle removed.");
      secondaryPane.current?.focus({ preventScroll: true });
    } catch {
      setCartNotice("Couldn’t update your cart. Try again.");
    }
  }

  function closeChat() {
    dialog.current?.close();
  }

  function onChatClose() {
    const panel = dialog.current;
    setMode("collapsed");
    setPane({ kind: "conversation" });
    requestAnimationFrame(() => {
      const transitions = panel?.getAnimations() ?? [];
      void Promise.allSettled(transitions.map((transition) => transition.finished)).then(() => {
        const focused = document.activeElement;
        if (panel?.open || (focused && focused !== document.body && !panel?.contains(focused))) return;
        launcher.current?.focus({ preventScroll: true });
      });
    });
  }

  function updateReply(id: number, update: (message: Message) => Message) {
    setMessages((current) => current.map((message) => message.id === id ? update(message) : message));
  }

  async function requestReply(history: Message[]) {
    if (inFlight.current) return;
    const controller = new AbortController();
    const reply: Message = { id: nextMessage.current++, role: "assistant", content: "" };
    inFlight.current = controller;
    followTranscript.current = true;
    setMessages([...history, reply]);
    setPending(true);

    try {
      const conversation = history
        .filter((message) => message.content.trim() && !message.error)
        .slice(-maxHistoryLength)
        .map(({ role, content }) => ({ role, content: content.slice(0, maxPromptLength) }));
      if (conversation[0]?.role === "assistant") conversation.shift();
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation, brief: brief.current, recentOffers: recentOffers(history) }),
        signal: controller.signal,
      });
      await readChatStream(response, (event) => {
        switch (event.type) {
          case "text":
            updateReply(reply.id, (message) => ({ ...message, content: message.content + event.delta }));
            break;
          case "bundles":
            updateReply(reply.id, (message) => ({ ...message, bundles: event.bundles }));
            break;
          case "brief":
            brief.current = event.brief;
            break;
        }
      });
    } catch (error) {
      if (!controller.signal.aborted) {
        const message = error instanceof Error && error.name === "Error"
          ? error.message
          : "The search couldn’t finish. Try again.";
        updateReply(reply.id, (current) => ({ ...current, error: message }));
      }
    } finally {
      if (inFlight.current === controller) {
        inFlight.current = null;
        if (!controller.signal.aborted) setPending(false);
      }
    }
  }

  function send(text: string) {
    const content = text.trim();
    if (!content || inFlight.current) return;
    const message: Message = { id: nextMessage.current++, role: "user", content };
    setDraft("");
    void requestReply([...messages, message]);
  }

  return (
    <>
      <div
        ref={launcherContainer}
        className="fleek-assistant-launcher"
        data-expanded={expanded}
        data-chat-open={open}
        inert={open}
        onBlur={(event) => {
          if (expanded && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            setMode((current) => current === "expanded" ? "collapsed" : current);
          }
        }}
        onKeyDown={(event) => {
          if (expanded && event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            collapseLauncher();
          }
        }}
      >
        <div className="fleek-assistant-launcher-surface">
          <button
            ref={launcher}
            type="button"
            className="fleek-assistant-trigger"
            aria-label={expanded ? "Collapse Fleek search" : undefined}
            aria-expanded={expanded}
            aria-controls="fleek-assistant-launcher-form"
            onClick={toggleLauncher}
          >
            <span className="fleek-assistant-trigger-mark" aria-hidden="true" />
            <span className="fleek-assistant-trigger-label" aria-hidden={expanded}>{launcherPrompt}</span>
          </button>
          <form
            id="fleek-assistant-launcher-form"
            className="fleek-assistant-launcher-form"
            inert={!expanded}
            onSubmit={(event) => {
              event.preventDefault();
              openChat();
            }}
          >
            <input
              ref={launcherInput}
              type="text"
              aria-label={launcherPrompt}
              placeholder={launcherPrompt}
              enterKeyHint={draft.trim() && !pending ? "send" : "go"}
              autoComplete="off"
              maxLength={maxPromptLength}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && event.nativeEvent.isComposing) event.preventDefault();
              }}
            />
            <button
              type="submit"
              className="fleek-assistant-launcher-submit"
              aria-label={draft.trim() && !pending ? "Send query" : "Open Fleek chat"}
              aria-haspopup="dialog"
              aria-controls="fleek-assistant"
              data-ready={Boolean(draft.trim()) && !pending}
            >
              <ArrowUp size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>

      <dialog
        id="fleek-assistant"
        ref={dialog}
        className="fleek-assistant"
        aria-label="Fleek chat"
        onClose={onChatClose}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            closeChat();
          }
        }}
      >
        <div className="fleek-assistant-surface">
          <header className="fleek-assistant-header">
            {pane.kind === "conversation" ? (
              <img className="fleek-assistant-logo" src="/fleek/logo.webp" alt="" width={64} height={23} />
            ) : (
              <button type="button" className="fleek-assistant-header-action" onClick={backToChat}>
                <ChevronLeft size={17} aria-hidden="true" /> Back to chat
              </button>
            )}
            {pane.kind !== "cart" && (
              <button type="button" className="fleek-assistant-header-action fleek-assistant-cart-toggle" onClick={() => openPane({ kind: "cart" })}>
                <ShoppingCart size={17} aria-hidden="true" /> Cart{cartCount > 0 && <span>{cartCount}</span>}
              </button>
            )}
            <button type="button" className="fleek-assistant-close" aria-label="Close chat" onClick={closeChat}>
              <X size={18} aria-hidden="true" />
            </button>
          </header>

          <div
            ref={transcript}
            className="fleek-assistant-transcript"
            hidden={pane.kind !== "conversation"}
            role="log"
            aria-label="Conversation"
            aria-busy={pending}
            tabIndex={0}
            onScroll={(event) => {
              const log = event.currentTarget;
              followTranscript.current = log.scrollHeight - log.scrollTop - log.clientHeight < 40;
            }}
          >
            {messages.length === 0 ? (
              <section className="fleek-assistant-welcome">
                <div className="fleek-assistant-welcome-intro">
                  <h2>What are you sourcing?</h2>
                  <p>Tell me the style, quantity, and budget you have in mind.</p>
                </div>
                <ul aria-label="Example requests">
                  {examples.map((example) => (
                    <li key={example}>
                      <button
                        type="button"
                        onClick={() => {
                          transcript.current?.focus({ preventScroll: true });
                          send(example);
                        }}
                      >
                        {example}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : (
              <ol className="fleek-assistant-messages">
                {messages.map((message, index) => (
                  <li key={message.id} className={`fleek-assistant-message fleek-assistant-message-${message.role}`}>
                    {!!message.bundles?.length && <BundleCarousel bundles={message.bundles} onOpen={(bundle) => openPane({ kind: "offer", bundle })} />}
                    {message.content && <p className="fleek-assistant-message-text">{message.content}</p>}
                    {message.error && (
                      <div className="fleek-assistant-error">
                        <p role="alert">{message.error}</p>
                        {index === messages.length - 1 && (
                          <button type="button" onClick={() => void requestReply(messages.slice(0, -1))} disabled={pending}>
                            Try again
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </div>
          {pane.kind !== "conversation" && (
            <div
              key={pane.kind}
              ref={secondaryPane}
              className="fleek-assistant-transcript fleek-assistant-secondary"
              tabIndex={-1}
              aria-label={pane.kind === "cart" ? "Preview cart" : "Bundle details"}
            >
              {pane.kind === "cart" ? (
                <CartPanel
                  lines={cartLines}
                  checkoutHref={checkoutHref}
                  onChangeQuantity={changeOfferQuantity}
                  onRemove={removeOffer}
                  onCheckout={closeChat}
                />
              ) : (
                <div className="fleek-assistant-offer">
                  <img src={pane.bundle.image} alt={pane.bundle.imageAlt} width={320} height={240} />
                  <div className="fleek-assistant-offer-info">
                    <h2>{pane.bundle.title}</h2>
                    {pane.bundle.supplier && <p>{pane.bundle.supplier}</p>}
                    <p>{pane.bundle.quantity} pieces · Grade {pane.bundle.grade} · {pane.bundle.bundleType}</p>
                    <p><strong>{money.format(pane.bundle.totalPrice)}</strong> · {money.format(pane.bundle.unitPrice)} per piece</p>
                    <p>{pane.bundle.stock} {pane.bundle.stock === 1 ? "bundle" : "bundles"} available{pane.bundle.shippingIncluded && " · Shipping included"}</p>
                    <button className="fleek-assistant-add-offer" type="button" onClick={() => addOffer(pane.bundle)}>
                      <ShoppingCart size={17} aria-hidden="true" /> Add to cart
                    </button>
                    <Link href={cartProductPath(pane.bundle)} onNavigate={closeChat}>View full listing</Link>
                  </div>
                </div>
              )}
              {cartNotice && <p className="fleek-assistant-cart-notice" role="status">{cartNotice}</p>}
            </div>
          )}
          {pane.kind === "conversation" && pending && <p className="fleek-assistant-progress" role="status">Looking for matching bundles…</p>}
        </div>

        <div className="fleek-assistant-composer-area" hidden={pane.kind !== "conversation"}>
          <form
            className="fleek-assistant-composer"
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
          >
            <label className="fleek-assistant-offscreen" htmlFor="fleek-assistant-prompt">Ask about bundles</label>
            <textarea
              id="fleek-assistant-prompt"
              ref={composer}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(draft);
                }
              }}
              rows={1}
              maxLength={maxPromptLength}
              placeholder="Describe the bundles you need"
            />
            <button type="submit" aria-label="Send message" disabled={pending || !draft.trim()}>
              <ArrowUp size={20} aria-hidden="true" />
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
