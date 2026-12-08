import Link from "next/link";
import { getCompositionCategories, getAllCompositions, getCompositionTitle, getCompositionField } from "@/lib/wordpress";

type Props = { params: Promise<{ slug: string }> };

export default async function CatalogueCategoryPage({ params }: Props) {
  const { slug } = await params;
  try {
    const categories = await getCompositionCategories();
    const category = categories.find((item) => item.slug === slug);
    if (!category) return <section className="content-shell"><h1>Category not found</h1><Link className="text-link" href="/catalogue">Back to catalogue</Link></section>;
    const compositions = await getAllCompositions(category.id);
    return <section className="content-shell"><Link className="text-link" href="/catalogue">← Catalogue</Link><div className="page-heading" style={{ marginTop: 28 }}><div><p className="eyebrow">Catalogue grouping</p><h1>{category.name}</h1></div><span>{compositions.length} works</span></div><div className="work-grid">{compositions.map((composition) => <Link className="work-card" href={`/catalogue/${composition.slug}`} key={composition.id}><h2>{getCompositionTitle(composition)}</h2><p>{getCompositionField(composition, "instrumentation")}</p><p className="work-meta">{getCompositionField(composition, "composition_date")}</p></Link>)}</div></section>;
  } catch {
    return <section className="content-shell"><h1>Catalogue category</h1><p className="status-panel">Category pages will load after the WordPress REST API is available.</p><Link className="text-link" href="/catalogue">Back to catalogue</Link></section>;
  }
}
