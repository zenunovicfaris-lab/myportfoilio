import { useTranslations } from "next-intl";

type EduItem = { degree: string; institution: string; period: string };
type LangItem = { name: string; level: string };

/** Two ruled tables side by side, closing the experience section: schooling, then languages. */
export default function EducationSection() {
  const t = useTranslations("education");

  const items = t.raw("items") as EduItem[];
  const languages = t.raw("languages") as LangItem[];

  return (
    <div id="education" className="grid-12 split-tables">
      <h3 className="split-tables__head">{t("heading")}</h3>
      <table className="table">
        <caption>{t("educationLabel")}</caption>
        <tbody>
          {items.map((item, i) => (
            <tr key={i}>
              <th scope="row">
                {item.degree}
                <span className="label" style={{ display: "block", fontWeight: 400 }}>
                  {item.institution}
                </span>
              </th>
              <td className="mono label" style={{ whiteSpace: "nowrap", textAlign: "right", paddingRight: 0 }}>
                {item.period}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <table className="table">
        <caption>{t("languagesLabel")}</caption>
        <tbody>
          {languages.map((lang, i) => (
            <tr key={i}>
              <th scope="row">{lang.name}</th>
              <td>{lang.level}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
