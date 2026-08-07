import { useQuery } from '@tanstack/react-query';
import { ExternalLink, TrendingUp } from 'lucide-react';

interface ForecastPost {
  title: string;
  link: string;
  pubDate: string;
  contentSnippet: string;
  content: string;
}

export default function YearlyForecastSection() {
  const { data, isLoading } = useQuery<{ posts: ForecastPost[] }>({
    queryKey: ['/api/forecast'],
  });

  if (isLoading) {
    return (
      <section className="py-24 px-6 bg-card/10">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-12 bg-muted rounded w-2/3 mb-4"></div>
            <div className="h-6 bg-muted rounded w-1/3 mb-12"></div>
            <div className="grid gap-6">
              <div className="h-48 bg-muted rounded"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const posts = data?.posts || [];

  return (
    <section className="py-24 px-6 bg-card/10">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-8 h-8 text-purple" />
          <h2 className="text-4xl md:text-5xl font-bold">
            <span className="text-foreground">Yearly</span>{' '}
            <span className="text-purple">Forecast</span>
          </h2>
        </div>
        <p className="text-muted-foreground mb-12 max-w-2xl">
          My annual predictions on how the digital world will unfold
        </p>

        <div className="space-y-6">
          {posts.map((post, index) => (
            <article
              key={post.link}
              className={`group p-8 rounded-lg border border-border bg-card/50 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:border-purple/50 hover:shadow-lg hover:shadow-purple/10 ${
                index === 0 ? 'border-purple/30' : ''
              }`}
              data-testid={`forecast-post-${index}`}
            >
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                <h3 className="text-2xl font-semibold group-hover:text-purple transition-colors">
                  {post.title}
                </h3>
                <time className="text-sm text-muted-foreground font-mono whitespace-nowrap">
                  {new Date(post.pubDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric'
                  })}
                </time>
              </div>

              <p className="text-muted-foreground mb-6 line-clamp-3">
                {post.contentSnippet || post.content.substring(0, 300) + '...'}
              </p>

              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-purple hover:text-cyan transition-colors font-medium group"
                data-testid={`link-read-more-${index}`}
              >
                Read full forecast
                <ExternalLink className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
            </article>
          ))}
        </div>

        {posts.length === 0 && !isLoading && (
          <div className="text-center py-12 text-muted-foreground">
            <p>No forecasts available at the moment. Check back soon!</p>
          </div>
        )}
      </div>
    </section>
  );
}
