"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";

import { EMAIL, PROFILES, TELEPHONE, WEB3FORMS_ACCESS_KEY } from "../../lib/entity";
import ContactSuccess, { type SentRequest } from "./ContactSuccess";

const WHATSAPP_NUMBER = TELEPHONE.replace(/\D/g, "");

export default function ContactSection() {
  const t = useTranslations("contact");

  const cards = [
    {
      href: `tel:${TELEPHONE}`,
      title: t("phone"),
      value: "+387 60 305 5894",
    },
    {
      href: `https://wa.me/${WHATSAPP_NUMBER}`,
      title: t("whatsapp"),
      value: "+387 60 305 5894",
      external: true,
    },
    {
      href: `mailto:${EMAIL}`,
      title: t("email"),
      value: EMAIL,
    },
    {
      href: PROFILES.linkedin,
      title: t("linkedin"),
      value: "/fariszenunovic",
      external: true,
    },
  ];

  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the mailto link beside the button still works.
    }
  };
  const [sent, setSent] = useState<SentRequest | null>(null);
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t("formSubject"))}`;

  // Web3Forms emails the submission straight to the inbox tied to the access
  // key — no backend of our own, and nothing opens on the visitor's side.
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const field = (name: string) => String(form.get(name) ?? "").trim();

    // Sent as FormData, not JSON: a JSON content type triggers a CORS preflight,
    // which the Web3Forms API rejects. multipart/form-data is a simple request.
    const payload = new FormData();
    payload.append("access_key", WEB3FORMS_ACCESS_KEY);
    payload.append("subject", `${t("formSubject")} - ${field("website")}`);
    payload.append("from_name", "fariszenunovic.com");
    payload.append("name", field("name"));
    payload.append("email", field("email")); // Web3Forms uses this as the reply-to address
    payload.append("website", field("website"));
    payload.append("message", field("message"));
    payload.append("page", window.location.href);
    if (form.get("botcheck")) payload.append("botcheck", "on");

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: payload,
      });
      const data = (await res.json()) as { success?: boolean };
      if (res.ok && data.success) {
        setSent({ name: field("name"), email: field("email"), website: field("website") });
        setStatus("idle");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="section section--l" aria-labelledby="contact-heading">
      <div className="container">
        <div className="contact__intro">
          <h2 id="contact-heading">{t("heading")}</h2>
          <p className="lead">{t("description")}</p>
        </div>

        {/* Free audit request */}
        <div id="audit-form" className="contact__form">
          {sent ? (
            <ContactSuccess sent={sent} whatsappHref={whatsappHref} onReset={() => { setSent(null); setStatus("idle"); }} />
          ) : (
            <form onSubmit={onSubmit} className="form" aria-labelledby="audit-heading">
              <div className="form__intro">
                <h3 id="audit-heading">{t("auditHeading")}</h3>
                <p>{t("auditDesc")}</p>
              </div>
              <fieldset disabled={status === "sending"}>
                <label className="field">
                  <span>{t("formName")}</span>
                  <input name="name" required autoComplete="name" className="input" />
                </label>
                <label className="field">
                  <span>{t("formEmail")}</span>
                  <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="input" />
                </label>
                <label className="field">
                  <span>{t("formWebsite")}</span>
                  <input name="website" required inputMode="url" autoComplete="url" placeholder="https://" className="input" />
                </label>
                <label className="field field--area">
                  <span>{t("formMessage")}</span>
                  <textarea name="message" rows={4} className="input" />
                </label>

                {/* Honeypot: hidden from people, bots fill it and Web3Forms drops the submission */}
                <input type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                {status === "error" && (
                  <p role="alert" className="form__error">
                    {t("formError")}{" "}
                    <a href={`mailto:${EMAIL}`} className="link">{EMAIL}</a>
                  </p>
                )}

                <div className="form__actions">
                  <button type="submit" className="btn btn--primary" aria-busy={status === "sending" || undefined}>
                    {status === "sending" ? (
                      <>{t("formSending")} <Loader2 size={16} className="spin" aria-hidden="true" /></>
                    ) : (
                      t("formSubmit")
                    )}
                  </button>
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
                    {t("formSubmitWhatsApp")}
                  </a>
                </div>
                <p className="form__note">{t("formNote")}</p>
              </fieldset>
            </form>
          )}
        </div>

        <dl className="channels">
          {cards.map((c) => (
            <div key={c.title} className="channel">
              <dt className="label">{c.title}</dt>
              <dd>
                <a href={c.href} className="channel__value" {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {c.value}
                </a>
                {c.href.startsWith("mailto:") && (
                  <button type="button" className="copy" onClick={copyEmail}>
                    <span aria-live="polite">{copied ? t("copied") : t("copy")}</span>
                  </button>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
