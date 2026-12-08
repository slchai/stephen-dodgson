import Link from "next/link";
import { getCompositionCategories, getCompositionsPage, type WpCategory, type WpComposition } from "@/lib/wordpress";
import CatalogueList from "./catalogue-list";

export const metadata = { title: "Catalogue" };

export default async function CataloguePage() {
  let compositions: WpComposition[];
  let totalPages = 1;
  try {
    const result = await getCompositionsPage({ page: 1, perPage: 30 });
    compositions = result.compositions;
    totalPages = result.totalPages;
  } catch {
    return <section className="content-shell"><p className="eyebrow">Browse the works</p><h1>Catalogue</h1><p className="status-panel">The catalogue could not be loaded from WordPress. Check the CMS REST API connection.</p></section>;
  }

  // Category data is useful for filters and labels, but should not prevent the
  // catalogue itself from rendering when that separate REST endpoint is down.
  let categories: WpCategory[] = [];
  try {
    categories = await getCompositionCategories();
  } catch {
    // Render works without category chips or category names.
  }

  return <CatalogueList initialCompositions={compositions} initialTotalPages={totalPages} categories={categories} />;
}
