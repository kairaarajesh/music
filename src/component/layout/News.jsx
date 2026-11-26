import React, { useState, useEffect, useMemo } from 'react';
import Icon from '../common/Icons';
import {
  AllNews,
  extractNewsArray,
  timeAgo,
  formatDate,
  truncate,
  COUNTRIES,
  LANGUAGES,
  CATEGORIES,
} from '../api/newsApi.js';
import './News.css';

const News = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);

  // API filter state
  const [country, setCountry] = useState('in');
  const [language, setLanguage] = useState('ta');
  const [category, setCategory] = useState('');

  // Date range filter state
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // ── NEW: Pagination state ──
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(true);
  const ARTICLES_PER_PAGE = 10;

  /* ── Fetch news when filters OR page changes ── */
  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await AllNews.getAll(country, language, category, currentPage);
        const data = extractNewsArray(res);

        // If we got fewer than expected articles, there's no next page
        setHasMorePages(data.length >= ARTICLES_PER_PAGE);
        setArticles(data);
      } catch (err) {
        console.error('Failed to load news:', err);
        setError(err?.message || 'Could not load news.');
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [country, language, category, currentPage]);

  /* ── Reset to page 1 when filters change ── */
  const handleCountryChange = (val) => {
    setCountry(val);
    setCurrentPage(1);
  };

  const handleLanguageChange = (val) => {
    setLanguage(val);
    setCurrentPage(1);
  };

  const handleCategoryChange = (val) => {
    setCategory(val);
    setCurrentPage(1);
  };

  /* ── Filter by date range (client-side) ── */
  const filteredArticles = useMemo(() => {
    if (!fromDate && !toDate) return articles;

    return articles.filter((a) => {
      if (!a.publishedAt) return false;
      const articleDate = new Date(a.publishedAt.replace(' ', 'T'));

      if (fromDate) {
        const from = new Date(fromDate + 'T00:00:00');
        if (articleDate < from) return false;
      }

      if (toDate) {
        const to = new Date(toDate + 'T23:59:59');
        if (articleDate > to) return false;
      }

      return true;
    });
  }, [articles, fromDate, toDate]);

  const clearDates = () => {
    setFromDate('');
    setToDate('');
  };

  /* ── Pagination handlers ── */
  const goToNextPage = () => {
    if (hasMorePages) {
      setCurrentPage((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /* ── Page number buttons (show 5 around current) ── */
  const pageNumbers = useMemo(() => {
    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(currentPage + 2, currentPage + maxVisible);

    // Adjust start if we're near the beginning
    if (currentPage <= 3) {
      start = 1;
      end = Math.min(5, currentPage + 2);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }, [currentPage]);

  const openArticle = (article) => {
    setSelectedArticle(article);
    document.body.style.overflow = 'hidden';
  };

  const closeArticle = () => {
    setSelectedArticle(null);
    document.body.style.overflow = '';
  };

  const getCountryText = (c) => {
    if (!c) return '';
    if (Array.isArray(c)) return c.join(', ');
    return c;
  };

  const hasContent = (article) => {
    if (!article.content) return false;
    const c = article.content.trim();
    if (c === 'ONLY AVAILABLE IN PAID PLANS' || c.includes('PAID PLANS')) return false;
    if (c === 'null' || c === '[+]') return false;
    return c.length > 20;
  };

  const dateRangeLabel = useMemo(() => {
    if (!fromDate && !toDate) return '';
    const from = fromDate ? formatDate(fromDate) : 'Start';
    const to = toDate ? formatDate(toDate) : 'Now';
    return `${from} → ${to}`;
  }, [fromDate, toDate]);

  return (
    <div className="news-page">
      {/* ── Header ── */}
      <div className="news-page__header">
        <div className="news-page__eyebrow">News</div>
        <h1 className="news-page__title">
          Stay <span className="news-gradient-text">Informed.</span>
        </h1>
        <p className="news-page__subtitle">Real-time updates from around the world.</p>
      </div>

      {/* ── Filter Bar ── */}
      <div className="news-filters">
        <div className="news-filter">
          <label className="news-filter__label">Country</label>
          <select
            className="news-filter__select"
            value={country}
            onChange={(e) => handleCountryChange(e.target.value)}
          >
            {COUNTRIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="news-filter">
          <label className="news-filter__label">Language</label>
          <select
            className="news-filter__select"
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </div>

        <div className="news-filter">
          <label className="news-filter__label">Category</label>
          <select
            className="news-filter__select"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>

        <div className="news-filter">
          <label className="news-filter__label">From Date</label>
          <input
            type="date"
            className="news-filter__date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            max={toDate || undefined}
          />
        </div>

        <div className="news-filter">
          <label className="news-filter__label">To Date</label>
          <input
            type="date"
            className="news-filter__date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            min={fromDate || undefined}
          />
        </div>

        {(fromDate || toDate) && (
          <button className="news-filter__clear" onClick={clearDates}>
            <Icon name="close" size={14} />
            Clear
          </button>
        )}
      </div>

      {/* ── Results count ── */}
      <div className="news-results-bar">
        <span className="news-results-count">
          {loading ? 'Loading…' : `${filteredArticles.length} articles`}
          {!loading && ` · ${COUNTRIES.find(c => c.id === country)?.label || country}`}
          {!loading && ` · ${LANGUAGES.find(l => l.id === language)?.label || language}`}
          {!loading && ` · Page ${currentPage}`}
        </span>
        {!loading && dateRangeLabel && (
          <span className="news-results-daterange">
            <Icon name="clock" size={12} />
            {dateRangeLabel}
          </span>
        )}
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div className="news-grid">
          {Array.from({ length: 9 }).map((_, i) => (
            <div className="news-card news-card--skeleton" key={i}>
              <div className="news-skeleton news-skeleton--img" />
              <div className="news-skeleton news-skeleton--line" />
              <div className="news-skeleton news-skeleton--line news-skeleton--short" />
            </div>
          ))}
        </div>
      )}

      {/* ── Error ── */}
      {!loading && error && (
        <div className="news-empty">
          <Icon name="newspaper" size={48} />
          <h3>Couldn't load news</h3>
          <p>{error}</p>
          <button className="news-btn-primary" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      )}

      {/* ── Empty ── */}
      {!loading && !error && filteredArticles.length === 0 && (
        <div className="news-empty">
          <Icon name="search" size={48} />
          <h3>No articles found</h3>
          <p>Try different filters or date range.</p>
        </div>
      )}

      {/* ── Article Grid ── */}
      {!loading && !error && filteredArticles.length > 0 && (
        <>
          <div className="news-grid">
            {filteredArticles.map((article, idx) => (
              <article
                key={idx}
                className="news-card"
                onClick={() => openArticle(article)}
              >
                <div className="news-card__image">
                  <img
                    src={article.image || `https://picsum.photos/seed/news-${idx}/400/250`}
                    alt={article.title}
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = `https://picsum.photos/seed/fallback-${idx}/400/250`;
                    }}
                  />
                  <div className="news-card__overlay" />
                  {article.category && (
                    <span className="news-card__category">
                      {Array.isArray(article.category) ? article.category[0] : article.category}
                    </span>
                  )}
                </div>

                <div className="news-card__body">
                  <div className="news-card__meta">
                    {article.sourceIcon && (
                      <img
                        className="news-card__source-icon"
                        src={article.sourceIcon}
                        alt=""
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    )}
                    <span className="news-card__source">{article.source}</span>
                    <span className="news-card__time">{timeAgo(article.publishedAt)}</span>
                  </div>

                  <h4 className="news-card__title">{article.title}</h4>
                  <p className="news-card__desc">{truncate(article.description, 100)}</p>

                  <div className="news-card__footer">
                    <span className="news-card__lang">
                      {article.language}
                      {article.country && ` · ${getCountryText(article.country)}`}
                    </span>
                    <span className="news-card__read-more">Read →</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* ═══════════════════════════════════════════════════════
              PAGINATION — Prev / Page Numbers / Next
          ═══════════════════════════════════════════════════════ */}
          <div className="news-pagination">
            {/* Previous button */}
            <button
              className="news-pagination__btn news-pagination__btn--prev"
              onClick={goToPrevPage}
              disabled={currentPage === 1}
            >
              <Icon name="arrowRight" size={16} />
              Previous
            </button>

            {/* Page number buttons */}
            <div className="news-pagination__numbers">
              {/* Show "1 ..." if current page is far from start */}
              {currentPage > 3 && (
                <>
                  <button
                    className="news-pagination__num"
                    onClick={() => goToPage(1)}
                  >
                    1
                  </button>
                  {currentPage > 4 && <span className="news-pagination__dots">…</span>}
                </>
              )}

              {/* Numbered page buttons */}
              {pageNumbers.map((pageNum) => (
                <button
                  key={pageNum}
                  className={`news-pagination__num ${pageNum === currentPage ? 'is-active' : ''}`}
                  onClick={() => goToPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}

              {/* Show "... last" if there might be more pages */}
              {hasMorePages && currentPage <= 3 && (
                <span className="news-pagination__dots">…</span>
              )}
            </div>

            {/* Next button */}
            <button
              className="news-pagination__btn news-pagination__btn--next"
              onClick={goToNextPage}
              disabled={!hasMorePages || loading}
            >
              Next
              <Icon name="arrowRight" size={16} />
            </button>
          </div>
        </>
      )}

      {/* ── Full-Screen Article Modal ── */}
      {selectedArticle && (
        <div className="article-overlay" onClick={closeArticle}>
          <div className="article-modal" onClick={(e) => e.stopPropagation()}>
            <button className="article-modal__close" onClick={closeArticle}>
              <Icon name="close" size={24} />
            </button>

            <div className="article-modal__content">
              {selectedArticle.image && (
                <div className="article-modal__hero">
                  <img
                    src={selectedArticle.image}
                    alt={selectedArticle.title}
                    onError={(e) => {
                      e.target.src = 'https://picsum.photos/seed/hero-fallback/800/400';
                    }}
                  />
                  <div className="article-modal__hero-overlay" />
                </div>
              )}

              <div className="article-modal__body">
                <div className="article-modal__source-row">
                  {selectedArticle.sourceIcon && (
                    <img
                      className="article-modal__source-icon"
                      src={selectedArticle.sourceIcon}
                      alt=""
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                  <span className="article-modal__source-name">
                    {selectedArticle.source}
                  </span>
                  <span className="article-modal__time">
                    {formatDate(selectedArticle.publishedAt)}
                  </span>
                </div>

                <h1 className="article-modal__title">{selectedArticle.title}</h1>

                {selectedArticle.description && (
                  <p className="article-modal__description">
                    {selectedArticle.description}
                  </p>
                )}

                <div className="article-modal__tags">
                  {Array.isArray(selectedArticle.category) ? (
                    selectedArticle.category.map((cat, i) => (
                      <span key={i} className="article-modal__tag article-modal__tag--category">
                        {cat}
                      </span>
                    ))
                  ) : selectedArticle.category ? (
                    <span className="article-modal__tag article-modal__tag--category">
                      {selectedArticle.category}
                    </span>
                  ) : null}

                  {selectedArticle.language && (
                    <span className="article-modal__tag article-modal__tag--lang">
                      {selectedArticle.language}
                    </span>
                  )}

                  {Array.isArray(selectedArticle.country) ? (
                    selectedArticle.country.map((c, i) => (
                      <span key={i} className="article-modal__tag article-modal__tag--country">
                        {c}
                      </span>
                    ))
                  ) : selectedArticle.country ? (
                    <span className="article-modal__tag article-modal__tag--country">
                      {selectedArticle.country}
                    </span>
                  ) : null}
                </div>

                {hasContent(selectedArticle) ? (
                  <div className="article-modal__content-text">
                    {selectedArticle.content.split('\n').map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                ) : (
                  <div className="article-modal__paid-notice">
                    <Icon name="newspaper" size={24} />
                    <p>Full article content is available on the original source.</p>
                  </div>
                )}

                {selectedArticle.link && (
                  <a
                    href={selectedArticle.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="article-modal__source-link"
                  >
                    <Icon name="arrowRight" size={16} />
                    Read Full Article on {selectedArticle.source}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default News;