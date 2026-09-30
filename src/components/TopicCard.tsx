import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";

export type TopicLite = {
  id: string;
  title: string;
  slug: string;
  description: string;
  featured: boolean;
  view_count: number;
};

export function TopicCard({ topic }: { topic: TopicLite }) {
  return (
    <Link
      to="/topics/$slug"
      params={{ slug: topic.slug }}
      className="group flex min-h-44 flex-col border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-[var(--shadow-elevated)]"
    >
      <div className="flex items-center gap-2">
        {topic.featured ? <Badge>Featured</Badge> : <Badge variant="secondary">Topic</Badge>}
      </div>
      <h3 className="font-display text-lg font-semibold leading-snug group-hover:text-primary">
        {topic.title}
      </h3>
      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{topic.description}</p>
      <span className="mt-auto pt-3 text-xs font-semibold text-primary">Explore perspectives →</span>
    </Link>
  );
}
