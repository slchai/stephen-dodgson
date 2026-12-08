import Link from "next/link";
import { getCompositions, getCompositionField, getCompositionTitle, type WpComposition } from "@/lib/wordpress";

async function getHomeContent(): Promise<{ sample: WpComposition[]; catalogueAvailable: boolean }> {
  try {
    const compositions = await getCompositions({ perPage: 6 });
    return { sample: compositions, catalogueAvailable: true };
  } catch {
    return { sample: [], catalogueAvailable: false };
  }
}

export default async function HomePage() {
  const { sample, catalogueAvailable } = await getHomeContent();
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Composer · 1924–2013</p>
        <h1>A catalogue of Stephen Dodgson’s music.</h1>
        <p className="hero-copy">Browse works by instrument and ensemble, with details about scores, recordings and publication.</p>
        <Link className="button" href="/catalogue">Explore the catalogue</Link>
      </section>
      <section className="content-shell">
        <div className="page-heading"><div><p className="eyebrow">Selected works</p><h2>From the catalogue</h2></div><Link className="text-link" href="/catalogue">View all works</Link></div>
        {!catalogueAvailable ? <p className="status-panel">The WordPress catalogue could not be loaded. Check the CMS REST API connection.</p> : (
          <div className="work-grid">{sample.map((composition) => <Link className="work-card" href={`/catalogue/${composition.slug}`} key={composition.id}><h2>{getCompositionTitle(composition)}</h2><p>{getCompositionField(composition, "instrumentation")}</p><p className="work-meta">{getCompositionField(composition, "composition_date")}</p></Link>)}</div>
        )}
      </section>
    </>
  );
}
