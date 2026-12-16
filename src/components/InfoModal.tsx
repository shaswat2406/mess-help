import { X, Clock, Info, Sparkles, RefreshCw, ArrowRight } from 'lucide-react';
import {
  MESS_NOTES,
  MESS_SERVICES_2026_2027,
  MESS_TIMINGS,
  SEASON_BRACKET_LABELS,
  UMS_SERVICE_PATH,
  type SeasonBracket,
} from '../data/messMenu';

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
  weekOffset: 0 | 7;
  onChangeWeekOffset: (offset: 0 | 7) => void;
  seasonOverride: SeasonBracket | 'auto';
  onChangeSeasonOverride: (val: SeasonBracket | 'auto') => void;
  autoSeason: SeasonBracket | null;
  todayLabel: string;
}

export function InfoModal({
  open,
  onClose,
  weekOffset,
  onChangeWeekOffset,
  seasonOverride,
  onChangeSeasonOverride,
  autoSeason,
  todayLabel,
}: InfoModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Mess Timings and Services">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Mess Info, Timings &amp; Services</h2>
          <button type="button" className="icon-btn square" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-content">
          {/* Cycle Calibration */}
          <div className="info-block">
            <h3>
              <RefreshCw size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              14-Day Cycle Calibration
            </h3>
            <div className="calibration-box">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Today is automatically tracked as <strong>{todayLabel}</strong> (loops{' '}
                <code>Saturday 2 → Sunday 1</code>). If the hostel ever shifts weeks:
              </div>
              <div className="week-switch" style={{ width: 'fit-content' }}>
                <button
                  type="button"
                  className={`week-tab ${weekOffset === 0 ? 'active' : ''}`}
                  onClick={() => onChangeWeekOffset(0)}
                >
                  Default (Dec 17 = Thu 2)
                </button>
                <button
                  type="button"
                  className={`week-tab ${weekOffset === 7 ? 'active' : ''}`}
                  onClick={() => onChangeWeekOffset(7)}
                >
                  Swap Week 1 ↔ Week 2
                </button>
              </div>
            </div>
          </div>

          {/* Season Bracket Preview */}
          <div className="info-block">
            <h3>
              <Sparkles size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              Seasonal Vegetable Bracket
            </h3>
            <div className="calibration-box">
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Auto-detected season:{' '}
                <strong>{autoSeason ? SEASON_BRACKET_LABELS[autoSeason] : 'Off-bracket (Jun–Jul)'}</strong>
              </div>
              <div className="week-switch" style={{ flexWrap: 'wrap', width: 'fit-content' }}>
                <button
                  type="button"
                  className={`week-tab ${seasonOverride === 'auto' ? 'active' : ''}`}
                  onClick={() => onChangeSeasonOverride('auto')}
                >
                  Auto
                </button>
                {(['aug-oct', 'nov-feb', 'mar-may'] as SeasonBracket[]).map((b) => (
                  <button
                    key={b}
                    type="button"
                    className={`week-tab ${seasonOverride === b ? 'active' : ''}`}
                    onClick={() => onChangeSeasonOverride(b)}
                  >
                    {SEASON_BRACKET_LABELS[b]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mess Timings */}
          <div className="info-block">
            <h3>
              <Clock size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              Official Mess Timings
            </h3>
            <table className="timings-table">
              <thead>
                <tr>
                  <th>Meal</th>
                  <th>Working Days</th>
                  <th>Sundays / Holidays</th>
                </tr>
              </thead>
              <tbody>
                {MESS_TIMINGS.working.map((slot, idx) => (
                  <tr key={slot.meal}>
                    <td style={{ fontWeight: 700 }}>{slot.shortLabel}</td>
                    <td>{slot.display}</td>
                    <td>{MESS_TIMINGS.holiday[idx].display}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mess Services 2026-2027 */}
          <div className="info-block">
            <h3>Mess Services (2026 – 2027)</h3>
            {MESS_SERVICES_2026_2027.map((svc) => (
              <div key={svc.title} className="service-item">
                <div className="service-item-top">
                  <span>{svc.title}</span>
                  {svc.tag && <span className="pill accent">{svc.tag}</span>}
                </div>
                <p>{svc.description}</p>
              </div>
            ))}
            <div style={{ marginTop: 8, marginBottom: 6, fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              How to opt for Soft Food / Packed Breakfast / Lunch Box:
            </div>
            <div className="ums-path">
              {UMS_SERVICE_PATH.map((step, i) => (
                <span key={step} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span>{step}</span>
                  {i < UMS_SERVICE_PATH.length - 1 && <ArrowRight size={12} />}
                </span>
              ))}
            </div>
            <div style={{ marginTop: 8, fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              <strong>Note:</strong> Extra milk and fresh fruits are available at the Café on a cash basis only.
            </div>
          </div>

          {/* Committee Notes */}
          <div className="info-block">
            <h3>
              <Info size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              Committee Notes
            </h3>
            <ol className="notes-list">
              {MESS_NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
