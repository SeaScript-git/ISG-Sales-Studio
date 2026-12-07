import { useMemo, useState } from 'react';
import { ArrowUpRight, Building2, Cpu, Search, Sparkles, X } from 'lucide-react';
import {
  ALL_PRODUCTS,
  DIVISIONS,
  SILICON_FOUNDATION,
  SLIDE_PILLAR_ORDER,
  getDivisionInfo,
  getPillarById,
} from '../../data/portfolioData';
import { buildElevatorHref, buildPillarHref } from '../../logic/router';
import type { DivisionCode, PortfolioProduct } from '../../types/isg';

export function PortfolioMapView() {
  const [selectedDivision, setSelectedDivision] = useState<DivisionCode | null>(null);
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();

  const matchesFilter = (product: PortfolioProduct): boolean => {
    if (selectedDivision && product.division !== selectedDivision) return false;
    if (!normalizedQuery) return true;
    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.slideLabel.toLowerCase().includes(normalizedQuery) ||
      product.tagline.toLowerCase().includes(normalizedQuery) ||
      product.division.toLowerCase().includes(normalizedQuery)
    );
  };

  const matchCount = useMemo(
    () => ALL_PRODUCTS.filter((p) => matchesFilter(p)).length,
    [selectedDivision, normalizedQuery],
  );

  const activeDivisionInfo = selectedDivision ? getDivisionInfo(selectedDivision) : null;

  return (
    <>
      <section className="uhero">
        <div className="uhero-inner">
          <span className="eyebrow">Broadcom Infrastructure Software Group · Interactive Architecture</span>
          <h1>ISG Broadcom Portfolio — The Products</h1>
          <p>
            Explore all <strong>30 official Broadcom ISG products</strong> across all 5 Pillars and
            7 Business Divisions. Click any product tile below to jump straight to its full
            technical breakdown and SE Explainer Video — or test your skills in the 3D Elevator!
          </p>
          <div className="hero-cta-row">
            <a className="btn primary" href={buildElevatorHref()}>
              <Building2 size={17} aria-hidden="true" />
              Play 3D Elevator Pitch (2–5 Pillars)
            </a>
            <a className="btn navy" href={buildPillarHref('infrastructure', true)}>
              <Sparkles size={16} aria-hidden="true" />
              Watch SE Pillar Briefings
            </a>
          </div>
        </div>
      </section>

      <div className="content-wrap">
        {/* Search & Filter Toolbar */}
        <section className="section-block" aria-labelledby="map-heading">
          <div className="portfolio-toolbar">
            <div>
              <span className="kind">Click Any Product to Open Its Pillar Explanation</span>
              <h2 id="map-heading" className="section-title" style={{ marginBottom: 0 }}>
                Interactive ISG Portfolio Map ({matchCount} of {ALL_PRODUCTS.length} Products)
              </h2>
            </div>

            <div className="portfolio-search-wrap">
              <Search size={16} className="portfolio-search-ico" aria-hidden="true" />
              <input
                type="search"
                className="portfolio-search-input"
                placeholder="Search products (e.g. HyperArmor, TrueSource, SYSVIEW, vDefend)..."
                aria-label="Search Broadcom ISG products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="portfolio-search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {activeDivisionInfo && (
            <div className="division-active-banner">
              <div>
                <strong>
                  Filtered by {activeDivisionInfo.code} ({activeDivisionInfo.name}):
                </strong>{' '}
                {activeDivisionInfo.description}
              </div>
              <button
                type="button"
                className="btn sm"
                onClick={() => setSelectedDivision(null)}
              >
                Show All Divisions
              </button>
            </div>
          )}

          {/* Main Architecture Map + Right-Side Division Legend */}
          <div className="portfolio-board-grid">
            <div className="portfolio-stack" role="region" aria-label="5 ISG Portfolio Pillars">
              {SLIDE_PILLAR_ORDER.map((pillarId) => {
                const pillar = getPillarById(pillarId);
                const openProducts =
                  pillarId === 'infrastructure'
                    ? pillar.products.filter((p) => p.subGroup === 'open')
                    : pillar.products;
                const mainframeProducts =
                  pillarId === 'infrastructure'
                    ? pillar.products.filter((p) => p.subGroup === 'mainframe')
                    : [];

                return (
                  <div key={pillar.id} className="pillar-row">
                    <a
                      className="pillar-row-label"
                      href={buildPillarHref(pillar.id)}
                      title={`Open ${pillar.name} Pillar`}
                    >
                      <span className="pillar-row-kicker">Pillar 0{pillar.number}</span>
                      <strong>
                        {pillar.id === 'infrastructure' ? (
                          <>
                            INFRASTRUCTURE
                            <small>OPEN &amp; Mainframe</small>
                          </>
                        ) : (
                          pillar.shortName.toUpperCase()
                        )}
                      </strong>
                    </a>

                    <div className="pillar-row-body">
                      <div className="pillar-tiles-grid">
                        {openProducts.map((product) => {
                          const div = getDivisionInfo(product.division);
                          const isMatch = matchesFilter(product);
                          return (
                            <a
                              key={product.id}
                              href={buildPillarHref(pillar.id, { productId: product.id })}
                              className={`product-tile ${isMatch ? '' : 'dimmed'}`}
                              style={
                                {
                                  '--tile-bg': div.bgHex,
                                  '--tile-border': div.borderHex,
                                  '--tile-fg': div.textHex,
                                } as React.CSSProperties
                              }
                              title={`${product.name} (${div.code}) — Click for full breakdown`}
                            >
                              <span className="product-tile-top">
                                <span className="product-tile-div">{div.code}</span>
                                <ArrowUpRight size={13} aria-hidden="true" />
                              </span>
                              <strong className="product-tile-name">{product.slideLabel}</strong>
                              <span className="product-tile-sub">{product.shortName}</span>
                            </a>
                          );
                        })}
                      </div>

                      {mainframeProducts.length > 0 && (
                        <div className="pillar-tiles-grid" style={{ marginTop: 8 }}>
                          {mainframeProducts.map((product) => {
                            const div = getDivisionInfo(product.division);
                            const isMatch = matchesFilter(product);
                            return (
                              <a
                                key={product.id}
                                href={buildPillarHref(pillar.id, { productId: product.id })}
                                className={`product-tile ${isMatch ? '' : 'dimmed'}`}
                                style={
                                  {
                                    '--tile-bg': div.bgHex,
                                    '--tile-border': div.borderHex,
                                    '--tile-fg': div.textHex,
                                  } as React.CSSProperties
                                }
                                title={`${product.name} (${div.code}) — Click for full breakdown`}
                              >
                                <span className="product-tile-top">
                                  <span className="product-tile-div">{div.code}</span>
                                  <ArrowUpRight size={13} aria-hidden="true" />
                                </span>
                                <strong className="product-tile-name">{product.slideLabel}</strong>
                                <span className="product-tile-sub">{product.shortName}</span>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* SILICON Foundation Bar */}
              <div className="silicon-row">
                <div className="silicon-badge">
                  <Cpu size={16} aria-hidden="true" />
                  <span>{SILICON_FOUNDATION.title}</span>
                </div>
                <div className="silicon-text">
                  <strong>{SILICON_FOUNDATION.subtitle}</strong>
                  <span>{SILICON_FOUNDATION.summary}</span>
                </div>
              </div>
            </div>

            {/* Right-Side Interactive Division Legend */}
            <aside className="division-legend paper-card" aria-label="Business Division Legend">
              <span className="kind">Divisions</span>
              <h3 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 800 }}>
                Filter by Business Unit
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '0.8rem', color: 'var(--mu)' }}>
                Click any division badge to highlight its products across the 5 Pillars.
              </p>

              <div className="division-list">
                {DIVISIONS.map((div) => {
                  const isActive = selectedDivision === div.code;
                  const count = ALL_PRODUCTS.filter((p) => p.division === div.code).length;
                  return (
                    <button
                      key={div.code}
                      type="button"
                      className={`division-pill-btn ${isActive ? 'active' : ''}`}
                      style={
                        {
                          '--tile-bg': div.bgHex,
                          '--tile-border': div.borderHex,
                          '--tile-fg': div.textHex,
                        } as React.CSSProperties
                      }
                      aria-pressed={isActive}
                      onClick={() =>
                        setSelectedDivision((prev) => (prev === div.code ? null : div.code))
                      }
                    >
                      <span className="division-swatch">{div.code}</span>
                      <span className="division-meta">
                        <strong>{div.name}</strong>
                        <small>{count} products</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </>
  );
}
