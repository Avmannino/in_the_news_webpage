import { useState } from "react";
import NewsArticle from "./components/NewsArticle";
import { articles } from "./data/articles";
import "./App.css";

const LOGO_URL = `${import.meta.env.BASE_URL}images/wings-logo.png`;

function App() {
  const [logoFailed, setLogoFailed] = useState(false);

  const [featured, ...rest] = [...articles].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <div className="news-page">
      <header className="page-header">
        {!logoFailed ? (
          <img
            src={LOGO_URL}
            alt="Wings Arena"
            className="wings-logo"
            onError={() => setLogoFailed(true)}
          />
        ) : (
          <div className="logo-fallback" aria-label="Wings Arena">
            <span>WINGS</span>
            <small>ARENA</small>
          </div>
        )}

        <h1 className="page-title">In The News</h1>

        <div className="header-accent" aria-hidden="true" />
      </header>

      <main className="articles" aria-label="Wings Arena news articles">
        {featured && <NewsArticle article={featured} featured />}

        {rest.length > 0 && (
          <div className="articles-grid">
            {rest.map((article) => (
              <NewsArticle key={article.id} article={article} />
            ))}
          </div>
        )}
      </main>

      <footer className="page-footer">
        <p>&copy; {new Date().getFullYear()} Wings Arena &middot; Stamford, CT</p>
      </footer>
    </div>
  );
}

export default App;
