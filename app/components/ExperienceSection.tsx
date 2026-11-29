import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import type { IconType } from "react-icons";
import {
  SiCss,
  SiGithub,
  SiGooglesearchconsole,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiReact,
  SiSemrush,
  SiTailwindcss,
  SiTypescript,
  SiWordpress,
} from "react-icons/si";

import EducationSection from "./EducationSection";

// Brand marks from Simple Icons, drawn in currentColor so every one is the same grey.
const TOOLS: { name: string; Icon: IconType }[] = [
  { name: "Google Search Console", Icon: SiGooglesearchconsole },
  { name: "SEMrush", Icon: SiSemrush },
  { name: "WordPress", Icon: SiWordpress },
  { name: "Next.js", Icon: SiNextdotjs },
  { name: "React", Icon: SiReact },
  { name: "TypeScript", Icon: SiTypescript },
  { name: "JavaScript", Icon: SiJavascript },
  { name: "Tailwind CSS", Icon: SiTailwindcss },
  { name: "HTML5", Icon: SiHtml5 },
  { name: "CSS3", Icon: SiCss },
  { name: "GitHub", Icon: SiGithub },
];

// Non-translatable static data per timeline entry (by index)
const TIMELINE_STATIC: { muted?: boolean; current?: boolean }[] = [
  { muted: true },
  {},
  {},
  {},
  { current: true },
];

type TimelineMsg = {
  period: string;
  role: string;
  company: string;
  bullets: string[];
  caption?: string;
};

/**
 * Rows: one disclosure per role, the period at the left edge, the role and company
 * beside it, the bullets inside. The current role opens by default. Every bullet is
 * in the server HTML whether a row is open or not.
 */
export default function ExperienceSection() {
  const t = useTranslations("experience");

  const timeline = (t.raw("timeline") as TimelineMsg[]).map((msg, i) => ({
    ...msg,
    ...TIMELINE_STATIC[i],
  }));

  return (
    <section id="resume" className="section" aria-labelledby="resume-heading">
      <div className="container">
        <div className="head">
          <h2 id="resume-heading">{t("heading")}</h2>
          <p className="lead">{t("description")}</p>
        </div>

        <ol className="rows">
          {timeline.map((entry, i) => (
            <li key={`${entry.period}-${i}`} className={entry.muted ? "row--muted" : undefined} data-light>
              <details className="disclosure" open={entry.current}>
                <summary>
                  <span className="row__period mono label">{entry.period}</span>
                  <h3 className="row__title">
                    {entry.role}
                    <span className="label">{entry.company}</span>
                  </h3>
                  <span className="row__state label">
                    {entry.current && t("current")}
                    <ChevronDown size={20} className="row__chevron" aria-hidden="true" />
                  </span>
                </summary>
                <div className="row__body">
                  <ul>
                    {entry.bullets.map((b, bi) => (
                      <li key={bi}>{b}</li>
                    ))}
                  </ul>
                </div>
              </details>
            </li>
          ))}
        </ol>

        <div className="tools">
          <p className="label">{t("technologiesLabel")}</p>
          <ul className="tool-list">
            {TOOLS.map(({ name, Icon }) => (
              <li key={name}>
                <Icon size={18} aria-hidden="true" />
                {name}
              </li>
            ))}
          </ul>
        </div>

        <EducationSection />
      </div>
    </section>
  );
}
