import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';

export function StageHeader({ stageNum, title, description, networkStatus, onOpenProtocols }) {
  const statusClass = networkStatus?.includes('CRITICAL')
    ? 'danger'
    : networkStatus?.includes('RECOVERED')
      ? 'recovered'
      : networkStatus?.includes('CONGESTED') || networkStatus?.includes('DEGRADED')
        ? 'warning'
        : 'healthy';

  return (
    <div className="stage-header">
      <div>
        <div className="stage-kicker">Stage {stageNum} of 8</div>
        <h1 className="stage-title">{title}</h1>
        <p className="stage-desc">{description}</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        {onOpenProtocols && (
          <button className="btn btn-outline btn-sm" onClick={onOpenProtocols}>
            <BookOpen size={14} /> Protocol Guide
          </button>
        )}
        <div className={`status-chip ${statusClass}`}>
          <span className="conn-dot" /> {networkStatus || 'OPERATIONAL'}
        </div>
      </div>
    </div>
  );
}

export function StageFooter({ onBack, onNext, backLabel = 'Back', nextLabel = 'Next Stage', nextDisabled = false, extra = null }) {
  return (
    <div className="stage-footer">
      <button className="btn btn-outline" onClick={onBack}>
        <ArrowLeft size={16} /> {backLabel}
      </button>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        {extra}
        {onNext && (
          <button className="btn btn-primary" onClick={onNext} disabled={nextDisabled}>
            {nextLabel} <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
