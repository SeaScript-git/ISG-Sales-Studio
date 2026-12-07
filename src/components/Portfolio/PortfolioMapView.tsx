import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Cpu,
  Database,
  Info,
  Layers,
  LayoutGrid,
  Network,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ALL_PRODUCTS,
  DIVISIONS,
  PAIS_EMEA_FOOTNOTE,
  PILLAR_LAYER_META,
  SILICON_FOUNDATION,
  SLIDE_PILLAR_ORDER,
  SOLUTION_LENSES,
  getDivisionInfo,
  getPillarById,
  getProductRole,
} from '../../data/portfolioData';
import { buildElevatorHref, buildPillarHref } from '../../logic/router';
import type { DivisionCode, PillarId, PortfolioProduct } from '../../types/isg';

type ViewMode = 'stack' | 'divisions';

const PILLAR_ICONS: Record<PillarId, typeof ShieldCheck> = {
  security: ShieldCheck,
  'data-layer': Database,
  platform: Layers,
  networking: Network,
  infrastructure: Server,
};

const LENS_ICONS: Record<string, typeof Sparkles> = {
  'private-ai': Sparkles,
  'zero-trust-ransomware': ShieldCheck,
  'hybrid-mainframe': Server,
  'trusted-supply-chain': Layers,
};

const SILICON_CHIPS = [
  'Custom AI XPUs',
  'Tomahawk & Jericho Ethernet',
  'Brocade FC & PCIe/Storage',
];

export function PortfolioMapView() {
  const [viewMode, setViewMode] = useState<ViewMode>('stack');
  const [selectedDivision, setSelectedDivision] = useState<DivisionCode | null>(null);
  const [selectedLensId, setSelectedLensId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [previewProduct, setPreviewProduct] = useState<PortfolioProduct | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const activeLens = useMemo(
    () => SOLUTION_LENSES.find((lens) => lens.id === selectedLensId) ?? null,
    [selectedLensId],
  );
  const activeLensSet = useMemo(
    () => (activeLens ? new Set(activeLens.productIds) : null),
    [activeLens],
  );

  const hasActiveFilter = Boolean(
    selectedDivision || activeLensSet || normalizedQuery.length > 0,
  );

  const matchesFilter = (product: PortfolioProduct, ignoreDivision = false): boolean => {
    if (!ignoreDivision && selectedDivision && product.division !== selectedDivision) {
      return false;
    }
    if (activeLensSet && !activeLensSet.has(product.id)) {
      return false;
    }
    if (!normalizedQuery) return true;
    const divInfo = getDivisionInfo(product.division);
    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.slideLabel.toLowerCase().includes(normalizedQuery) ||
      product.tagline.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery) ||
      product.whenToPitch.toLowerCase().includes(normalizedQuery) ||
      product.division.toLowerCase().includes(normalizedQuery) ||
      divInfo.name.toLowerCase().includes(normalizedQuery)
    );
  };

  const matchCount = useMemo(
    () =>
      ALL_PRODUCTS.filter((p) => matchesFilter(p, viewMode === 'divisions')).length,
    [viewMode, selectedDivision, activeLensSet, normalizedQuery],
  );

  const activeDivisionInfo = selectedDivision ? getDivisionInfo(selectedDivision) : null;

  const lensPillarCount = useMemo(() => {
    if (!activeLens) return 0;
    const pillars = new Set<PillarId>();
    for (const product of ALL_PRODUCTS) {
      if (activeLens.productIds.includes(product.id)) {
        pillars.add(product.pillarId);
      }
    }
    return pillars.size;
  }, [activeLens]);

  const handleSelectLens = (lensId: string) => {
    setSelectedDivision(null);
    setSelectedLensId((prev) => (prev === lensId ? null : lensId));
  };

  const handleSelectDivision = (code: DivisionCode | null) => {
    setSelectedLensId(null);
    setSelectedDivision((prev) => (prev === code ? null : code));
  };

  const handleResetAll = () => {
    setSelectedDivision(null);
    setSelectedLensId(null);
    setQuery('');
  };

  const renderBlueprintCard = (product: PortfolioProduct) => {
    const div = getDivisionInfo(product.division);
    const isMatch = matchesFilter(product);
    const cardStateClass = hasActiveFilter
      ? isMatch
        ? 'is-highlighted'
        : 'is-dimmed'
      : '';

    return (
      <a
        key={product.id}
        href={buildPillarHref(product.pillarId, { productId: product.id })}
        className={`bp-card ${cardStateClass}`}
        style={
          {
            '--div-accent': div.borderHex,
            '--div-tint': div.bgHex,
            '--div-ink': div.textHex,
          } as React.CSSProperties
        }
        title={`${product.name} (${div.code}) — Click for full Pillar breakdown & SE video`}
        onMouseEnter={() => setPreviewProduct(product)}
        onFocus={() => setPreviewProduct(product)}
        onMouseLeave={() => setPreviewProduct(null)}
        onBlur={() => setPreviewProduct(null)}
      >
        <span className="bp-card-top">
          <span className="bp-div-badge">{div.code}</span>
          <ArrowUpRight size={14} className="bp-card-arrow" aria-hidden="true" />
        </span>
        <strong className="bp-card-title">{product.slideLabel}</strong>
        <span className="bp-card-role">{getProductRole(product)}</span>
      </a>
    );
  };

  const previewDivision = previewProduct ? getDivisionInfo(previewProduct.division) : null;
  const previewPillar = previewProduct ? getPillarById(previewProduct.pillarId) : null;

  return (
    <>
      <section className="uhero portfolio-hero">
        <div className="uhero-inner">
          <span className="eyebrow">
            Broadcom Infrastructure Software Group · Full-Stack Architecture
          </span>
          <h1>ISG Broadcom Portfolio — From Silicon to Sovereign AI</h1>
          <p>
            One unified software blueprint built on Broadcom Silicon: pairing{' '}
            <strong>Private Cloud &amp; z/OS Mainframe Infrastructure</strong> with software-defined
            networking, platform orchestration, hardened SLSA-3 data services, and Zero-Trust AI
            security. Click any product to jump directly to its Pillar deep dive and SE briefing.
          </p>

          <div className="chips">
            <span className="chip">30 Official Products</span>
            <span className="chip">5 Architectural Layers</span>
            <span className="chip">7 Business Divisions</span>
            <span className="chip">2 Core Engines: Open + z/OS</span>
          </div>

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

      <div className="portfolio-content-wrap">
        <section className="section-block" aria-labelledby="map-heading">
          {/* Full-Width Command Deck */}
          <div className="portfolio-command-deck">
            <div className="command-deck-top">
              <div className="command-title-group">
                <span className="kind">Interactive Architectural Blueprint</span>
                <h2 id="map-heading" className="section-title" style={{ marginBottom: 0 }}>
                  ISG Portfolio Explorer{' '}
                  <span className="count-pill">
                    {matchCount} / {ALL_PRODUCTS.length}
                  </span>
                </h2>
              </div>

              <div className="command-controls">
                <div className="view-switch" role="tablist" aria-label="Portfolio view mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'stack'}
                    className={`view-switch-btn ${viewMode === 'stack' ? 'active' : ''}`}
                    onClick={() => setViewMode('stack')}
                  >
                    <Layers size={15} aria-hidden="true" />
                    Architecture Stack
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={viewMode === 'divisions'}
                    className={`view-switch-btn ${viewMode === 'divisions' ? 'active' : ''}`}
                    onClick={() => setViewMode('divisions')}
                  >
                    <LayoutGrid size={15} aria-hidden="true" />
                    By Division (7 BUs)
                  </button>
                </div>

                <div className="portfolio-search-wrap">
                  <Search size={16} className="portfolio-search-ico" aria-hidden="true" />
                  <input
                    type="search"
                    className="portfolio-search-input"
                    placeholder="Search products, roles, divisions, or pitch cues..."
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

                {hasActiveFilter && (
                  <button type="button" className="btn sm" onClick={handleResetAll}>
                    <RotateCcw size={13} aria-hidden="true" />
                    Reset Filters
                  </button>
                )}
              </div>
            </div>

            {/* Row 2: Solution Lenses (Cross-Pillar Sales Stories) */}
            <div className="deck-filter-row">
              <span className="deck-row-label">Solution Lenses (Cross-Pillar Stories)</span>
              <div className="lens-strip" role="group" aria-label="Cross-pillar solution lenses">
                {SOLUTION_LENSES.map((lens) => {
                  const Icon = LENS_ICONS[lens.id] ?? Sparkles;
                  const isActive = selectedLensId === lens.id;
                  return (
                    <button
                      key={lens.id}
                      type="button"
                      aria-pressed={isActive}
                      className={`lens-chip ${isActive ? 'active' : ''}`}
                      style={{ '--lens-accent': lens.accentHex } as React.CSSProperties}
                      onClick={() => handleSelectLens(lens.id)}
                    >
                      <Icon size={14} aria-hidden="true" />
                      <span>{lens.shortLabel}</span>
                      <span className="lens-chip-count">{lens.productIds.length}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: Division Filter Chips (visible in Stack mode) */}
            {viewMode === 'stack' && (
              <div className="deck-filter-row">
                <span className="deck-row-label">Business Divisions (7 Units)</span>
                <div className="division-chip-strip" role="group" aria-label="Filter by division">
                  <button
                    type="button"
                    aria-pressed={selectedDivision === null}
                    className={`div-chip-btn ${selectedDivision === null ? 'active' : ''}`}
                    onClick={() => setSelectedDivision(null)}
                  >
                    <span>All Divisions</span>
                    <span className="div-chip-count">{ALL_PRODUCTS.length}</span>
                  </button>

                  {DIVISIONS.map((div) => {
                    const isActive = selectedDivision === div.code;
                    const count = ALL_PRODUCTS.filter((p) => p.division === div.code).length;
                    return (
                      <button
                        key={div.code}
                        type="button"
                        aria-pressed={isActive}
                        className={`div-chip-btn ${isActive ? 'active' : ''}`}
                        style={{ '--div-accent': div.borderHex } as React.CSSProperties}
                        onClick={() => handleSelectDivision(div.code)}
                        title={`${div.name} — ${div.description}`}
                      >
                        <span className="div-chip-dot" aria-hidden="true" />
                        <span>{div.code}</span>
                        <span className="div-chip-count">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active Lens Banner */}
            {activeLens && (
              <div
                className="lens-story-banner"
                style={{ '--lens-accent': activeLens.accentHex } as React.CSSProperties}
              >
                <div className="lens-story-main">
                  <div className="lens-story-meta">
                    <span className="lens-buyer-pill">Target Buyer: {activeLens.buyer}</span>
                    <span className="lens-span-pill">
                      Spans {lensPillarCount} Pillars · {activeLens.productIds.length} Products
                    </span>
                  </div>
                  <p className="lens-story-text">
                    <strong>{activeLens.title}:</strong> {activeLens.pitchSummary}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => setSelectedLensId(null)}
                >
                  Clear Lens
                </button>
              </div>
            )}

            {/* Active Division Banner */}
            {viewMode === 'stack' && activeDivisionInfo && (
              <div className="division-active-banner">
                <div>
                  <strong>
                    {activeDivisionInfo.code} · {activeDivisionInfo.name}:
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
          </div>

          {/* VIEW A: Full-Width Architecture Stack */}
          {viewMode === 'stack' ? (
            <div className="arch-blueprint" role="region" aria-label="5 ISG Architectural Layers">
              {SLIDE_PILLAR_ORDER.map((pillarId) => {
                const pillar = getPillarById(pillarId);
                const meta = PILLAR_LAYER_META[pillarId];
                const LayerIcon = PILLAR_ICONS[pillarId];
                const pillarMatches = pillar.products.filter((p) => matchesFilter(p)).length;

                const openProducts =
                  pillarId === 'infrastructure'
                    ? pillar.products.filter((p) => p.subGroup === 'open')
                    : pillar.products;
                const mainframeProducts =
                  pillarId === 'infrastructure'
                    ? pillar.products.filter((p) => p.subGroup === 'mainframe')
                    : [];

                return (
                  <div key={pillar.id} className="arch-tier-block">
                    <section
                      className="arch-tier"
                      style={{ '--tier-accent': meta.accentHex } as React.CSSProperties}
                      aria-label={pillar.name}
                    >
                      <header className="arch-tier-head">
                        <div className="arch-tier-title-wrap">
                          <span className="arch-tier-icon" aria-hidden="true">
                            <LayerIcon size={18} />
                          </span>
                          <div>
                            <span className="arch-tier-kicker">
                              {meta.layerNumber} · {meta.verb}
                            </span>
                            <h3 className="arch-tier-name">{pillar.name}</h3>
                            <p className="arch-tier-sub">{meta.subtitle}</p>
                          </div>
                        </div>

                        <div className="arch-tier-actions">
                          <span className="arch-tier-count">
                            {hasActiveFilter
                              ? `${pillarMatches} / ${pillar.products.length} active`
                              : `${pillar.products.length} products`}
                          </span>
                          <a className="arch-tier-link" href={buildPillarHref(pillar.id)}>
                            <span>Explore Pillar &amp; SE Video</span>
                            <ArrowRight size={14} aria-hidden="true" />
                          </a>
                        </div>
                      </header>

                      {pillarId === 'infrastructure' ? (
                        <div className="infra-dual-engine">
                          <div className="infra-chamber open">
                            <div className="infra-chamber-head">
                              <strong>PRIVATE CLOUD INFRASTRUCTURE</strong>
                              <span>{openProducts.length} Open Systems Products</span>
                            </div>
                            <div className="bp-cards-grid">
                              {openProducts.map((product) => renderBlueprintCard(product))}
                            </div>
                            <p className="pais-footnote">
                              <Info size={13} aria-hidden="true" />
                              <span>{PAIS_EMEA_FOOTNOTE}</span>
                            </p>
                          </div>

                          <div className="infra-chamber mainframe">
                            <div className="infra-chamber-head">
                              <strong>MAINFRAME SOFTWARE DIVISION · z/OS CORE ENGINE</strong>
                              <span>{mainframeProducts.length} Mainframe Products</span>
                            </div>
                            <div className="bp-cards-grid">
                              {mainframeProducts.map((product) => renderBlueprintCard(product))}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="bp-cards-grid">
                          {openProducts.map((product) => renderBlueprintCard(product))}
                        </div>
                      )}
                    </section>

                    <div className="arch-flow-connector" aria-hidden="true">
                      <span className="arch-flow-line" />
                      <span className="arch-flow-badge">
                        <ArrowUp size={12} />
                      </span>
                      <span className="arch-flow-line" />
                    </div>
                  </div>
                );
              })}

              {/* Layer 00: Hardware Silicon Foundation */}
              <section className="silicon-foundation" aria-label="Silicon Hardware Bedrock">
                <div className="silicon-foundation-head">
                  <span className="silicon-foundation-icon" aria-hidden="true">
                    <Cpu size={20} />
                  </span>
                  <div>
                    <span className="silicon-kicker">Layer 00 · Hardware Bedrock</span>
                    <h3 className="silicon-title">{SILICON_FOUNDATION.title}</h3>
                  </div>
                </div>

                <div className="silicon-foundation-body">
                  <div className="silicon-chips-row">
                    {SILICON_CHIPS.map((chip) => (
                      <span key={chip} className="silicon-hw-chip">
                        {chip}
                      </span>
                    ))}
                  </div>
                  <p className="silicon-summary">{SILICON_FOUNDATION.summary}</p>
                </div>
              </section>
            </div>
          ) : (
            /* VIEW B: By Business Division (7 BUs) */
            <div className="divisions-grid" role="region" aria-label="7 Broadcom Business Divisions">
              {DIVISIONS.map((div) => {
                const divProducts = ALL_PRODUCTS.filter((p) => p.division === div.code);
                const matchingInDiv = divProducts.filter((p) => matchesFilter(p, true));
                const coveredPillars = Array.from(
                  new Set(divProducts.map((p) => getPillarById(p.pillarId).shortName)),
                );
                const divMuted = hasActiveFilter && matchingInDiv.length === 0;

                return (
                  <article
                    key={div.code}
                    className={`division-bu-card ${divMuted ? 'is-dimmed' : ''}`}
                    style={
                      {
                        '--div-accent': div.borderHex,
                        '--div-tint': div.bgHex,
                        '--div-ink': div.textHex,
                      } as React.CSSProperties
                    }
                  >
                    <header className="division-bu-head">
                      <div className="division-bu-title-row">
                        <span className="division-bu-code">{div.code}</span>
                        <div>
                          <h3 className="division-bu-name">{div.name}</h3>
                          <p className="division-bu-desc">{div.description}</p>
                        </div>
                      </div>
                      <span className="division-bu-count">{divProducts.length} products</span>
                    </header>

                    <div className="division-bu-pillars">
                      {coveredPillars.map((pillarName) => (
                        <span key={pillarName} className="division-bu-pillar-tag">
                          {pillarName}
                        </span>
                      ))}
                    </div>

                    <ul className="bu-product-list">
                      {divProducts.map((product) => {
                        const pillar = getPillarById(product.pillarId);
                        const isMatch = matchesFilter(product, true);
                        const itemState = hasActiveFilter
                          ? isMatch
                            ? 'is-highlighted'
                            : 'is-dimmed'
                          : '';
                        return (
                          <li key={product.id}>
                            <a
                              href={buildPillarHref(product.pillarId, { productId: product.id })}
                              className={`bu-product-link ${itemState}`}
                              onMouseEnter={() => setPreviewProduct(product)}
                              onFocus={() => setPreviewProduct(product)}
                              onMouseLeave={() => setPreviewProduct(null)}
                              onBlur={() => setPreviewProduct(null)}
                            >
                              <div className="bu-product-main">
                                <strong>{product.slideLabel}</strong>
                                <span>{getProductRole(product)}</span>
                              </div>
                              <div className="bu-product-meta">
                                <span className="bu-product-pillar">{pillar.shortName}</span>
                                <ArrowUpRight size={14} aria-hidden="true" />
                              </div>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                    {div.code === 'VCF' && (
                      <p className="pais-footnote">
                        <Info size={13} aria-hidden="true" />
                        <span>{PAIS_EMEA_FOOTNOTE}</span>
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Sticky Quick-Peek Spotlight Bar */}
          <div className="quick-peek-bar" aria-live="polite">
            {previewProduct && previewDivision && previewPillar ? (
              <div className="quick-peek-active">
                <div className="quick-peek-badges">
                  <span
                    className="bp-div-badge"
                    style={
                      {
                        '--div-accent': previewDivision.borderHex,
                      } as React.CSSProperties
                    }
                  >
                    {previewDivision.code}
                  </span>
                  <span className="quick-peek-pillar">{previewPillar.shortName}</span>
                  <strong className="quick-peek-name">{previewProduct.name}</strong>
                </div>
                <p className="quick-peek-tagline">{previewProduct.tagline}</p>
                <p className="quick-peek-cue">
                  <strong>Pitch cue:</strong> {previewProduct.whenToPitch}
                </p>
                {previewProduct.licensingNote && (
                  <p className="quick-peek-licensing">{previewProduct.licensingNote}</p>
                )}
              </div>
            ) : (
              <div className="quick-peek-idle">
                <Sparkles size={16} aria-hidden="true" />
                <span>
                  Showing <strong>{matchCount}</strong> of {ALL_PRODUCTS.length} products · Hover
                  or focus any product card for an instant sales briefing, or click to open its full
                  Pillar breakdown &amp; SE Explainer Video.
                </span>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
