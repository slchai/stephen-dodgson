import type { Metadata } from "next";
import Link from "next/link";
import { getCompositions, getCompositionField, getCompositionMedia, getCompositionTitle, getPlainText } from "@/lib/wordpress";
import ScorePreviewLightbox from "./score-preview-lightbox";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const [composition] = await getCompositions({ slug, perPage: 1 });
    return composition ? { title: getCompositionTitle(composition) } : { title: "Work not found" };
  } catch {
    return { title: "Catalogue work" };
  }
}

export default async function PiecePage({ params }: Props) {
  const { slug } = await params;
  try {
    const [composition] = await getCompositions({ slug, perPage: 1 });
    if (!composition) return <section className="content-shell"><h1>Work not found</h1><Link className="text-link" href="/catalogue">Back to catalogue</Link></section>;
    const title = getCompositionTitle(composition);
    const scoreId = Number(getCompositionField(composition, "score_attachment_id"));
    const score = scoreId ? await getCompositionMedia(scoreId) : undefined;
    const fields = [
      ["Instrumentation", getCompositionField(composition, "instrumentation")],
      ["Date", getCompositionField(composition, "composition_date")],
      ["Duration", getCompositionField(composition, "duration")],
      ["Publisher", getCompositionField(composition, "publisher")],
      ["Catalogue number", getCompositionField(composition, "catalogue_number")],
    ].filter(([, value]) => value);
    const preview = getCompositionField(composition, "preview_url") || score?.source_url || "";
    const purchase = getCompositionField(composition, "purchase_url");
    const audio = getCompositionField(composition, "audio_url");
    const publication = getCompositionField(composition, "publication_details");
    const performance = getCompositionField(composition, "performance_details");
    return <article className="content-shell piece"><Link className="text-link" href="/catalogue">← Catalogue</Link><p className="eyebrow" style={{ marginTop: 36 }}>Composition</p><h1>{title}</h1>{getPlainText(composition.excerpt.rendered) && <p className="hero-copy">{getPlainText(composition.excerpt.rendered)}</p>}<dl className="piece-facts">{fields.map(([label, value]) => <div className="piece-fact" key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{preview && <p><ScorePreviewLightbox preview={preview} title={title} /></p>}{purchase && <p><a className="text-link" href={purchase}>Purchase score</a></p>}{audio && <p><a className="text-link" href={audio}>Listen to recording</a></p>}{publication && <section><h2>Publication details</h2><p style={{ whiteSpace: "pre-line" }}>{publication}</p></section>}{performance && <section><h2>Performance details</h2><p style={{ whiteSpace: "pre-line" }}>{performance}</p></section>}</article>;
  } catch {
    return <section className="content-shell"><h1>Catalogue work</h1><p className="status-panel">This composition page will load when the WordPress catalogue API is available.</p><Link className="text-link" href="/catalogue">Back to catalogue</Link></section>;
  }
}
