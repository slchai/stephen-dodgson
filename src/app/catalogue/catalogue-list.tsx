"use client";

import Link from "next/link";
import { useState } from "react";
import { getCompositionField, getCompositionTitle, type WpCategory, type WpComposition } from "@/lib/wordpress";

const PAGE_SIZE = 30;

type Result = { compositions: WpComposition[]; totalPages: number };
type PageItem = number | `ellipsis-${number}-${number}`;

function getPageItems(totalPages: number, currentPage: number): PageItem[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const pages = [...new Set([1, 2, currentPage - 1, currentPage, currentPage + 1, totalPages - 1, totalPages])]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
  const items: PageItem[] = [];
  pages.forEach((pageNumber, index) => {
    if (index > 0 && pageNumber - pages[index - 1] > 1) {
      items.push(`ellipsis-${pages[index - 1]}-${pageNumber}`);
    }
    items.push(pageNumber);
  });
  return items;
}

export default function CatalogueList({ initialCompositions, initialTotalPages, categories }: {
  initialCompositions: WpComposition[];
  initialTotalPages: number;
  categories: WpCategory[];
}) {
  const [compositions, setCompositions] = useState(initialCompositions);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const [expandedPath, setExpandedPath] = useState<number[]>([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadPage(nextPage: number, nextSearch = search, nextCategoryId = categoryId) {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ page: String(nextPage) });
      if (nextSearch) params.set("search", nextSearch);
      if (nextCategoryId) params.set("category", String(nextCategoryId));
      const response = await fetch(`/api/catalogue?${params}`, { headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Catalogue request failed");
      const result = await response.json() as Result;
      setCompositions(result.compositions);
      setTotalPages(result.totalPages);
      setPage(nextPage);
      setSearch(nextSearch);
      setCategoryId(nextCategoryId);
    } catch {
      setError("The catalogue could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadPage(1, searchInput.trim(), categoryId);
  }

  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  const childrenByParent = new Map<number, WpCategory[]>();
  categories.forEach((category) => {
    const children = childrenByParent.get(category.parent) || [];
    children.push(category);
    childrenByParent.set(category.parent, children);
  });

  function getAncestorPath(id: number): number[] {
    const path: number[] = [];
    let category = categoriesById.get(id);
    while (category && category.parent !== 0) {
      path.unshift(category.parent);
      category = categoriesById.get(category.parent);
    }
    return path;
  }

  function selectCategory(category?: WpCategory) {
    void loadPage(1, search, category?.id);
    if (!category) {
      setExpandedPath([]);
      return;
    }
    const path = getAncestorPath(category.id);
    if (childrenByParent.has(category.id)) path.push(category.id);
    setExpandedPath(path);
  }

  function collapseSubcategories(categoryIdToCollapse: number) {
    setExpandedPath((current) => {
      const index = current.indexOf(categoryIdToCollapse);
      return index < 0 ? current : current.slice(0, index);
    });
  }

  function renderCategory(category: WpCategory, depth = 0): React.ReactNode {
    const children = childrenByParent.get(category.id) || [];
    const expanded = expandedPath.includes(category.id);
    return <div className={`category-option-group${depth ? " is-nested" : ""}`} key={category.id}>
      <button className={`category-option${categoryId === category.id ? " is-selected" : ""}`} style={{ paddingLeft: `${2 + depth * 14}px` }} type="button" onClick={() => selectCategory(category)} aria-pressed={categoryId === category.id}>
        {category.name}<span>{category.count}</span>
      </button>
      {expanded && children.length > 0 && <div className="category-subcategories">
        <button className="category-collapse" type="button" onClick={() => collapseSubcategories(category.id)} aria-label={`Hide ${category.name} subcategories`}>Hide subcategories <span aria-hidden="true">−</span></button>
        {children.map((child) => renderCategory(child, depth + 1))}
      </div>}
    </div>;
  }

  const pageItems = getPageItems(totalPages, page);

  return <section className="content-shell catalogue-shell">
    <div className="page-heading"><div><p className="eyebrow">Browse the works</p><h1>Catalogue</h1></div></div>
    <div className="catalogue-layout">
      <aside className={`catalogue-sidebar${mobileFiltersOpen ? " mobile-filters-open" : ""}`} aria-label="Catalogue categories">
        <button className="mobile-filter-toggle" type="button" aria-expanded={mobileFiltersOpen} aria-controls="catalogue-category-options" onClick={() => setMobileFiltersOpen((open) => !open)}>
          <span>Filter by category</span><span aria-hidden="true">{mobileFiltersOpen ? "−" : "+"}</span>
        </button>
        <div className="catalogue-category-options" id="catalogue-category-options">
          <h2>Categories</h2>
          <button className={`category-option${categoryId === undefined ? " is-selected" : ""}`} type="button" onClick={() => selectCategory()} aria-pressed={categoryId === undefined}>All works</button>
          {(childrenByParent.get(0) || []).map((category) => renderCategory(category))}
        </div>
      </aside>
      <div className="catalogue-results">
        <form className="catalogue-search" role="search" onSubmit={submitSearch}>
          <label htmlFor="catalogue-search">Search pieces</label>
          <div><input id="catalogue-search" type="search" placeholder="Search by title or keyword" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} /><button className="button" type="submit" disabled={loading}>Search</button></div>
        </form>
        <p className="catalogue-result-count">{loading ? "Loading works…" : `${compositions.length ? (page - 1) * PAGE_SIZE + 1 : 0}–${(page - 1) * PAGE_SIZE + compositions.length} pieces`}</p>
        {error && <p className="status-panel" role="alert">{error}</p>}
        {!loading && !error && compositions.length === 0 && <p className="status-panel">No pieces match your search.</p>}
        <ol className="catalogue-work-list">{compositions.map((composition) => <li key={composition.id}>
          <Link href={`/catalogue/${composition.slug}`} className="catalogue-work-link">
            <span className="catalogue-work-title">{getCompositionTitle(composition)}</span>
            <span className="catalogue-work-instrumentation">{getCompositionField(composition, "instrumentation")}</span>
            <span className="catalogue-work-categories">{composition["composition-categories"].map((id) => categories.find((category) => category.id === id)?.name).filter(Boolean).join(" · ")}</span>
          </Link>
        </li>)}</ol>
        <nav className="catalogue-pagination" aria-label="Catalogue pages">
          <button type="button" className="pagination-button" disabled={page === 1 || loading} onClick={() => void loadPage(page - 1)}>Previous</button>
          <div className="catalogue-page-numbers">{pageItems.map((item) => typeof item === "number" ? <button type="button" key={item} className={`pagination-button page-number${item === page ? " is-current" : ""}`} aria-current={item === page ? "page" : undefined} disabled={loading || item === page} onClick={() => void loadPage(item)}>{item}</button> : <span className="page-ellipsis" key={item}>…</span>)}</div>
          <button type="button" className="pagination-button" disabled={page >= totalPages || loading} onClick={() => void loadPage(page + 1)}>Next</button>
        </nav>
      </div>
    </div>
  </section>;
}
