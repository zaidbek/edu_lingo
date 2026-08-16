import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { ARTICLES } from "../lib/mock";

export const Route = createFileRoute("/blog/$id")({
  loader: ({ params }) => {
    const article = ARTICLES.find((a) => a.id === params.id);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Статья недоступна — EDU Lingo" }, { name: "robots", content: "noindex" }] };
    }
    const { article } = loaderData;
    return {
      meta: [
        { title: `${article.title} — EDU Lingo` },
        { name: "description", content: article.excerpt },
        { property: "og:title", content: article.title },
        { property: "og:description", content: article.excerpt },
      ],
    };
  },
  component: Article,
});

function Article() {
  const { article } = Route.useLoaderData();
  return (
    <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass mx-auto max-w-3xl rounded-3xl p-8">
      <Link to="/blog" className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Все статьи
      </Link>
      <div className="text-5xl">{article.emoji}</div>
      <h1 className="mt-4 text-3xl font-extrabold">{article.title}</h1>
      <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
        {article.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <Link to="/trainer" className="mt-8 inline-block rounded-2xl neo-btn px-6 py-3 font-extrabold">
        Применить на карточках
      </Link>
    </motion.article>
  );
}
