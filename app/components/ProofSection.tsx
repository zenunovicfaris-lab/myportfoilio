import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

/**
 * Showcase: the S-Line Search Console screen across the container, then the
 * Fudbal365 screen beside its note. Both are the user's own exports; the S-Line
 * caption is the one the experience timeline carries.
 */
export default function ProofSection() {
  const t = useTranslations("proof");
  const te = useTranslations("experience");
  const tp = useTranslations("portfolio");
  const locale = useLocale();
  const captions = (te.raw("timeline") as { caption?: string }[]).map((x) => x.caption);

  return (
    <section className="section section--flush-top" aria-labelledby="proof-heading">
      <div className="container">
        <div className="head">
          <h2 id="proof-heading">{t("heading")}</h2>
          <p className="lead">{t("lead")}</p>
        </div>

        <figure className="plate">
          <div className="plate__frame" data-kind="product">
            <Image
              src="/images/s-line-gsc-2026-12.png"
              alt={captions[4] ?? ""}
              width={1568}
              height={556}
              quality={90}
              sizes="(min-width: 1440px) 1312px, 100vw"
            />
          </div>
          <figcaption>
            {captions[4]}{" "}
            <Link href={`/${locale}/projekti/s-line`} className="link">
              {tp("caseStudy")}
            </Link>
          </figcaption>
        </figure>

        <div className="grid-12 proof__pair">
          <figure className="plate">
            <div className="plate__frame" data-kind="product">
              <Image
                src="/images/fudbal365-gsc-2026-12.png"
                alt={t("second")}
                width={1568}
                height={556}
                quality={90}
                sizes="(min-width: 1440px) 864px, 100vw"
              />
            </div>
          </figure>
          <div className="proof__note">
            <p>{t("second")}</p>
            <Link href={`/${locale}/projekti/fudbal365`} className="link">
              {tp("caseStudy")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
