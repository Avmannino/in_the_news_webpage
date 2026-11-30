import { useState } from "react";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default function NewsArticle({ article, featured = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showAuthor =
    article.author && article.author !== article.publication;

  return (
    <article
      className={`news-article${featured ? " news-article--featured" : ""}`}
    >
      <div className="article-media">
        {!imageFailed ? (
          <img
            src={article.image}
            alt={article.imageAlt}
            className="article-image"
            loading={featured ? "eager" : "lazy"}
            decoding="async"
            // Some publishers (e.g. Greenwich Free Press) block hotlinked
            // images when a Referer header is sent.
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div
            className="image-fallback"
            role="img"
            aria-label={article.imageAlt}
          >
            <span>WINGS ARENA</span>
          </div>
        )}

        {featured && <span className="article-badge">Latest</span>}
      </div>

      <div className="article-body">
        <div className="article-meta">
          <span className="article-publication">{article.publication}</span>
          <span className="meta-dot" aria-hidden="true">
            •
          </span>
          <time dateTime={article.date}>
            {dateFormatter.format(new Date(article.date))}
          </time>
        </div>

        <h2 className="article-headline">
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="article-link"
          >
            {article.headline}
            <span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </h2>

        {(showAuthor || article.photoCredit) && (
          <p className="article-credits">
            {showAuthor && <span>By {article.author}</span>}
            {article.photoCredit && <span>Photo: {article.photoCredit}</span>}
          </p>
        )}

        <span className="article-cta" aria-hidden="true">
          Read article
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 17 17 7" />
            <path d="M7 7h10v10" />
          </svg>
        </span>
      </div>
    </article>
  );
}
