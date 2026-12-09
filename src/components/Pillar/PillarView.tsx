import { type ReactNode, useEffect } from 'react';
import { ArrowLeft, Building2, CheckCircle2, Info, Layers, Target } from 'lucide-react';
import { getDivisionInfo, getPillarById } from '../../data/portfolioData';
import { buildElevatorHref, buildPortfolioHref } from '../../logic/router';
import type { PillarId, PortfolioProduct } from '../../types/isg';
import { SeVideoPlayer } from './SeVideoPlayer';

function renderInlineCode(text: string): ReactNode {
  if (!text.includes('`')) return text;
  return text.split(/(`[^`]+`)/g).map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code key={idx} className="inline-code">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

interface PillarViewProps {
  pillarId: PillarId;
  focusVideo: boolean;
  highlightedProductId?: string;
  masteredPillars: PillarId[];
}

function ProductCard({
  product,
  accentColor,
  isHighlighted,
}: {
  product: PortfolioProduct;
  accentColor: string;
  isHighlighted: boolean;
}) {
  const div = getDivisionInfo(product.division);

  return (
    <article
      id={`product-${product.id}`}
      className={`product-card ${isHighlighted ? 'highlighted-product' : ''}`}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span
          className="division-chip-sm"
          style={{
            background: div.bgHex,
            borderColor: div.borderHex,
            color: div.textHex,
          }}
        >
          {div.code} · {product.slideLabel}
        </span>
        <span className="pillar-tag">{product.category}</span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <h3>{product.name}</h3>
        <Layers size={16} style={{ color: accentColor, flexShrink: 0, marginTop: 4 }} aria-hidden="true" />
      </div>

      {isHighlighted && (
        <span className="selected-product-badge">Selected from Portfolio Map</span>
      )}

      <p style={{ margin: 0, fontSize: '0.9rem' }}>{renderInlineCode(product.summary)}</p>

      <ul className="pain-list">
        {product.highlights.map((item) => (
          <li key={item}>{renderInlineCode(item)}</li>
        ))}
      </ul>

      <div className="impact-note">
        <strong>Business Impact:</strong> {product.businessImpact}
      </div>

      {product.licensingNote && (
        <div className="licensing-note">
          <Info size={14} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>{product.licensingNote}</span>
        </div>
      )}

      <div className="pitch-cue-note">
        <Target size={14} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
        <span>
          <strong>When to Pitch:</strong> {product.whenToPitch}
        </span>
      </div>
    </article>
  );
}

export function PillarView({
  pillarId,
  focusVideo,
  highlightedProductId,
  masteredPillars,
}: PillarViewProps) {
  const pillar = getPillarById(pillarId);
  const isMastered = masteredPillars.includes(pillarId);

  // Scroll smoothly to clicked product card when arriving from Portfolio Map
  useEffect(() => {
    if (!highlightedProductId) return;
    const el = document.getElementById(`product-${highlightedProductId}`);
    if (el) {
      window.setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    }
  }, [highlightedProductId, pillarId]);

  const openProducts =
    pillarId === 'infrastructure'
      ? pillar.products.filter((p) => p.subGroup === 'open')
      : pillar.products;
  const mainframeProducts =
    pillarId === 'infrastructure'
      ? pillar.products.filter((p) => p.subGroup === 'mainframe')
      : [];

  return (
    <>
      <section className="uhero" style={{ background: pillar.heroGradient }}>
        <div className="uhero-inner">
          <span className="eyebrow">{pillar.eyebrow}</span>
          <h1>{pillar.name}</h1>
          <p>{pillar.subtitle}</p>
          <div className="chips">
            {pillar.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>
          <div className="hero-cta-row">
            <a className="btn primary" href={buildPortfolioHref()}>
              <ArrowLeft size={16} aria-hidden="true" />
              Back to Portfolio Map
            </a>
            <a className="btn navy" href={buildElevatorHref()}>
              <Building2 size={16} aria-hidden="true" />
              Test in 3D Elevator Pitch
            </a>
            {isMastered && (
              <span
                className="chip"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(31, 138, 76, 0.35)' }}
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                Pillar Pitched in Elevator
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="content-wrap">
        {/* Product Overview */}
        <section className="section-block" aria-labelledby="products-heading">
          <span className="kind">Complete Product Reference ({pillar.products.length} Products)</span>
          <h2 id="products-heading" className="section-title">
            Broadcom ISG Products in “{pillar.shortName}”
          </h2>
          <p style={{ maxWidth: '76ch', color: 'var(--mu)', marginTop: 0 }}>
            {pillar.overviewIntro}
          </p>

          {pillarId === 'infrastructure' && (
            <h3 style={{ margin: '18px 0 10px', fontSize: '1.05rem', fontWeight: 800 }}>
              Private Cloud Infrastructure ({openProducts.length})
            </h3>
          )}

          <div className="product-grid">
            {openProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                accentColor={pillar.accentColor}
                isHighlighted={highlightedProductId === product.id}
              />
            ))}
          </div>

          {mainframeProducts.length > 0 && (
            <>
              <h3 style={{ margin: '26px 0 10px', fontSize: '1.05rem', fontWeight: 800 }}>
                Mainframe Software Division — z/OS ({mainframeProducts.length})
              </h3>
              <div className="product-grid">
                {mainframeProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    accentColor="#c92a2a"
                    isHighlighted={highlightedProductId === product.id}
                  />
                ))}
              </div>
            </>
          )}
        </section>

        {/* SE Explainer Video */}
        <SeVideoPlayer pillar={pillar} autoFocusVideo={focusVideo} />

        {/* Back to Portfolio Map & Elevator */}
        <section className="section-block" aria-labelledby="case-return-heading">
          <div
            className="paper-card"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
              borderInlineStart: `5px solid ${pillar.accentColor}`,
            }}
          >
            <div style={{ maxWidth: '64ch' }}>
              <span className="kind">Ready to Pitch?</span>
              <h2 id="case-return-heading" style={{ margin: '2px 0 6px', fontSize: '1.2rem', fontWeight: 800 }}>
                Put {pillar.shortName} to Work in the 3D Elevator
              </h2>
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--mu)' }}>
                Combine these {pillar.products.length} {pillar.shortName} solutions with the other 4
                ISG Pillars to close C-Suite executives from Floor 10 up to the Floor 50 Penthouse.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a className="btn" href={buildPortfolioHref()}>
                <ArrowLeft size={16} aria-hidden="true" />
                Portfolio Map
              </a>
              <a className="btn primary" href={buildElevatorHref()}>
                <Building2 size={16} aria-hidden="true" />
                Launch 3D Elevator Pitch
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
