"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

export type SentRequest = { name: string; email: string; website: string };

type Props = {
  sent: SentRequest;
  whatsappHref: string;
  onReset: () => void;
};

/**
 * Shown only after Web3Forms confirms the submission (`success: true`), so the
 * thanks is never printed for a request that did not go through.
 */
export default function ContactSuccess({ sent, whatsappHref, onReset }: Props) {
  const t = useTranslations("contact.success");
  const tc = useTranslations("contact");
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so screen readers announce it and keyboard
  // users aren't left on a button that no longer exists.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const firstName = sent.name.split(/\s+/)[0] || sent.name;
  const site = sent.website.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const steps = [
    { title: t("step1Title"), text: t("step1Text", { website: site }) },
    { title: t("step2Title"), text: t("step2Text", { email: sent.email }) },
    { title: t("step3Title"), text: t("step3Text") },
  ];

  return (
    <div role="status" aria-live="polite" className="sent">
      <div className="grid gap-3">
        <h3 ref={headingRef} tabIndex={-1}>
          {t("title", { name: firstName })}
        </h3>
        <p className="text-ink-2">{t("text")}</p>
      </div>

      <dl className="facts">
        <div>
          <dt className="label">{tc("formWebsite")}</dt>
          <dd>{site}</dd>
        </div>
        <div>
          <dt className="label">{tc("formEmail")}</dt>
          <dd>{sent.email}</dd>
        </div>
      </dl>

      <div className="grid gap-3">
        <p className="label">{t("nextTitle")}</p>
        <ol className="steps">
          {steps.map((s) => (
            <li key={s.title}>
              <p>{s.title}</p>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="form__actions">
        <a href="#projects" className="btn btn--primary">
          {t("ctaProjects")}
        </a>
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="btn btn--secondary">
          {t("ctaWhatsApp")}
        </a>
        <button type="button" onClick={onReset} className="btn btn--secondary">
          {t("again")}
        </button>
      </div>
    </div>
  );
}
