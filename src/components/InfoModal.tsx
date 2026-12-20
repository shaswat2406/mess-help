import { useEffect } from 'react';
import { X } from 'lucide-react';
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
  holidayMode: boolean;
  onToggleHolidayMode: () => void;
  onReplayIntro: () => void;
}

function formatShortRange(display: string): string {
  const m = display.match(
    /^0?(\d{1,2}:\d{2})\s*(AM|PM)\s*–\s*0?(\d{1,2}:\d{2})\s*(AM|PM)$/i,
  );
  if (!m) return display;
  const [, t1, p1, t2, p2] = m;
  const s1 = p1.toLowerCase();
  const s2 = p2.toLowerCase();
  return s1 === s2 ? `${t1}–${t2} ${s2}` : `${t1} ${s1}–${t2} ${s2}`;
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
  holidayMode,
  onToggleHolidayMode,
  onReplayIntro,
}: InfoModalProps) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mess Timings and Services"
    >
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Mess Info &amp; Preferences</h2>
          <button
            type="button"
            className="icon-action"
            onClick={onClose}
            aria-label="Close"
            style={{ background: '#efe2cd', color: '#1d1612', borderColor: 'transparent' }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-content">
          <div className="info-block">
            <h3>Schedule Settings</h3>

            <div className="settings-row">
              <div>
                <div className="settings-label">Holiday Timings</div>
                <div className="settings-desc">
                  Use Sunday / holiday hours on weekdays
                </div>
              </div>
              <div className="modal-seg">
                <button
                  type="button"
                  className={`modal-seg-btn ${!holidayMode ? 'active' : ''}`}
                  onClick={() => holidayMode && onToggleHolidayMode()}
                >
                  Regular
                </button>
                <button
                  type="button"
                  className={`modal-seg-btn ${holidayMode ? 'active' : ''}`}
                  onClick={() => !holidayMode && onToggleHolidayMode()}
                >
                  Holiday
                </button>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-label">Cycle Week</div>
                <div className="settings-desc">
                  Today is {todayLabel} (loops Saturday 2 to Sunday 1)
                </div>
              </div>
              <div className="modal-seg">
                <button
                  type="button"
                  className={`modal-seg-btn ${weekOffset === 0 ? 'active' : ''}`}
                  onClick={() => onChangeWeekOffset(0)}
                >
                  Default
                </button>
                <button
                  type="button"
                  className={`modal-seg-btn ${weekOffset === 7 ? 'active' : ''}`}
                  onClick={() => onChangeWeekOffset(7)}
                >
                  Swap W1 / W2
                </button>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-label">Seasonal Vegetables</div>
                <div className="settings-desc">
                  Current:{' '}
                  {autoSeason
                    ? SEASON_BRACKET_LABELS[autoSeason]
                    : 'Off-bracket'}
                </div>
              </div>
              <div className="modal-seg season-grid">
                <button
                  type="button"
                  className={`modal-seg-btn ${seasonOverride === 'auto' ? 'active' : ''}`}
                  onClick={() => onChangeSeasonOverride('auto')}
                >
                  Auto
                </button>
                {(['aug-oct', 'nov-feb', 'mar-may'] as SeasonBracket[]).map(
                  (b) => (
                    <button
                      key={b}
                      type="button"
                      className={`modal-seg-btn ${seasonOverride === b ? 'active' : ''}`}
                      onClick={() => onChangeSeasonOverride(b)}
                    >
                      {SEASON_BRACKET_LABELS[b]}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-label">Dragon Mascot Intro</div>
                <div className="settings-desc">
                  Replay the animated serpentine loading screen
                </div>
              </div>
              <button
                type="button"
                className="modal-seg-btn active"
                onClick={onReplayIntro}
              >
                Replay Intro
              </button>
            </div>
          </div>

          <div className="info-block">
            <h3>Official Timings</h3>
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
                    <td>{formatShortRange(slot.display)}</td>
                    <td>{formatShortRange(MESS_TIMINGS.holiday[idx].display)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="info-block">
            <h3>Special Services (2026–2027)</h3>
            {MESS_SERVICES_2026_2027.map((svc) => (
              <div key={svc.title} className="service-row">
                <div className="service-row-title">
                  <span>{svc.title}</span>
                  {svc.tag && (
                    <span className="service-row-tag">{svc.tag}</span>
                  )}
                </div>
                <p>{svc.description}</p>
              </div>
            ))}
            <div className="ums-note">
              <strong>UMS opt-in path:</strong> {UMS_SERVICE_PATH.join(' → ')}.
              Extra milk and fresh fruits are available at the Café on cash
              basis.
            </div>
          </div>

          <div className="info-block">
            <h3>Committee Notes</h3>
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
