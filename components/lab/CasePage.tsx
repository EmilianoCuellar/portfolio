import Link from "next/link";
import Nav from "../ui/Nav";
import Contact from "./Contact";

type Point = [string, string];
type Props = {
  num: string; title: string; kicker: string; lede: string;
  meta: Point[]; story: React.ReactNode; points: Point[];
  demo?: React.ReactNode; demoLabel?: string; next: { href: string; name: string };
};

export default function CasePage({ num, title, kicker, lede, meta, story, points, demo, demoLabel, next }: Props) {
  return (
    <>
      <Nav />
      <main id="main">
        <section className="caseHero">
          <div className="wrap">
            <p className="label"><Link href="/#index">Index</Link> / <b>{num}</b> · {kicker}</p>
            <h1 className="display" data-split style={{ marginTop: 24 }}>{title}</h1>
            <p className="lede" data-reveal style={{ marginTop: 32 }}>{lede}</p>
            <div className="caseMeta" data-reveal>
              {meta.map(([k, v]) => (<div key={k}><span className="label">{k}</span><b>{v}</b></div>))}
            </div>
          </div>
        </section>

        {demo && (
          <section className="caseBody">
            <div className="wrap">
              <p className="label" style={{ marginBottom: 24 }}><b>●</b> {demoLabel ?? "Try it"}</p>
              <div data-reveal>{demo}</div>
            </div>
          </section>
        )}

        <section className="caseBody">
          <div className="wrap caseCols">
            <p className="label"><b>●</b> The story</p>
            <div className="caseProse" data-reveal>{story}</div>
          </div>
        </section>

        <section className="caseBody">
          <div className="wrap caseCols">
            <p className="label"><b>●</b> Decisions</p>
            <ol className="points">
              {points.map(([h, p]) => (<li key={h} data-reveal><div><h3>{h}</h3><p>{p}</p></div></li>))}
            </ol>
          </div>
        </section>

        <Link href={next.href} className="nextCase" data-cursor="View">
          <span className="label">Next chamber</span>
          <span className="display">{next.name} →</span>
        </Link>
      </main>
      <Contact />
    </>
  );
}
