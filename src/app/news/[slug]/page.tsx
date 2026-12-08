import Link from "next/link";
import { getPosts, getPlainText } from "@/lib/wordpress";

type Props = { params: Promise<{ slug: string }> };

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  try {
    const [post] = await getPosts({ slug, perPage: 1 });
    if (!post) return <section className="content-shell"><h1>Article not found</h1><Link className="text-link" href="/news">Back to news</Link></section>;
    return <article className="content-shell piece"><Link className="text-link" href="/news">← News</Link><p className="eyebrow" style={{ marginTop: 36 }}>{new Date(post.date).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })}</p><h1>{getPlainText(post.title.rendered)}</h1><div className="article-content" dangerouslySetInnerHTML={{ __html: post.content.rendered }} /></article>;
  } catch {
    return <section className="content-shell"><h1>News article</h1><p className="status-panel">This article will load when the WordPress REST API is available.</p><Link className="text-link" href="/news">Back to news</Link></section>;
  }
}
