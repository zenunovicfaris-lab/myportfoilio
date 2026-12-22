import { ChevronDown } from "lucide-react";

type Props = { items: { q: string; a: string }[] };

/**
 * Questions as disclosure rows. The answers are in the server HTML whether a row is
 * open or not, and they are the same strings the FAQPage schema carries.
 */
export default function FaqList({ items }: Props) {
  return (
    <ol className="rows faq">
      {items.map((item) => (
        <li key={item.q}>
          <details className="disclosure">
            <summary>
              <h3 className="row__title">{item.q}</h3>
              <span className="row__state">
                <ChevronDown size={20} className="row__chevron" aria-hidden="true" />
              </span>
            </summary>
            <div className="row__body">
              <p>{item.a}</p>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}
