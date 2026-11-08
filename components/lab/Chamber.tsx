import Link from "next/link";

type Props = {
  num: string; label: string; title: string; lede: string; href: string; status: string; live?: boolean;
  flip?: boolean; id?: string; children: React.ReactNode;
};

/** One chapter of the lab: an outlined number, a short pitch, then a live demo. */
export default function Chamber({ num, label, title, lede, href, status, live, flip, id, children }: Props) {
  return (
    <section className={`chamber ${flip ? "chamber--flip" : ""}`} id={id} aria-labelledby={`ch-${num}`}>
      <div className="wrap">
        <div className="chamberHead">
          <span className="chamberNum" aria-hidden="true">{num}</span>
          <div>
            <p className="label"><b>Chamber {num}</b> · {label}</p>
            <h2 className="h2" id={`ch-${num}`} data-split style={{ marginTop: 14 }}>{title}</h2>
            <p className="lede" data-reveal>{lede}</p>
          </div>
          <div className="chamberSide" data-reveal>
            <span className={`statusPill ${live ? "isLive" : ""}`}>{status}</span>
            <Link href={href} className="arrowLink" data-cursor="View">Case study <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div data-reveal>{children}</div>
      </div>
    </section>
  );
}
