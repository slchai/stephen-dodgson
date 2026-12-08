import Link from "next/link";
import { getCategories, getPosts, getPlainText } from "@/lib/wordpress";

export const metadata = { title: "News" };

export default async function NewsPage() {
  try {
    const categories = await getCategories();
    const news = categories.find((category) => category.slug === "news" || category.name.toLowerCase() === "news");
    if (!news) throw new Error("News category not available");
    const posts = await getPosts({ categoryId: news.id });
    return <section className="content-shell"><div className="page-heading"><div><p className="eyebrow">Updates and articles</p><h1>News</h1></div></div><div className="work-grid">{posts.map((post) => <Link className="work-card" href={`/news/${post.slug}`} key={post.id}><h2>{getPlainText(post.title.rendered)}</h2><p>{new Date(post.date).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })}</p><p>{getPlainText(post.excerpt.rendered)}</p></Link>)}</div></section>;
  } catch {
    return <section className="content-shell"><p className="eyebrow">Updates and articles</p><h1>News</h1><p className="status-panel">News posts will load once the WordPress REST API is available.</p></section>;
  }
}
