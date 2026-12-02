import { type FC, useEffect, useState } from 'react';
import { InternalPageLayout } from '../components/layout/InternalPageLayout';
import { ArchiveIcon } from '../components/shared/ArchiveIcons';
import { ALL_MENU_DESTINATIONS } from '../data/menuConfig';
import { useAudioContext } from '../hooks/useAudioContext';

interface NotFoundPageProps {
  onNavigate: (route: string) => void;
  onBackToMenu: () => void;
}

export const NotFoundPage: FC<NotFoundPageProps> = ({ onNavigate, onBackToMenu }) => {
  const { playSfx } = useAudioContext();
  const [showDetails, setShowDetails] = useState(false);

  // Log the 404 error for debugging
  useEffect(() => {
    const currentPath = window.location.pathname;
    console.warn(`[P3R Navigation] 404 Dark Hour Anomaly: ${currentPath} is unmapped`);
  }, []);

  return (
    <InternalPageLayout
      title="404 ANOMALY"
      sublabel="NAVIGATION ERROR // SECTOR NOT FOUND"
      sectionId="ERR"
      characterId="makoto"
      screenId="notFound"
      currentRoute="/404"
      onNavigate={onNavigate}
      onBackToMenu={onBackToMenu}
      customHint="INVALID ROUTE DETECTED. RETURN TO HUB VIA ESC"
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '60%',
          textAlign: 'center',
          gap: '24px',
        }}
      >
        <div
          style={{
            background: '#0F1722',
            border: '1px solid rgba(222, 232, 242, 0.14)',
            borderLeft: '4px solid var(--p3r-red)',
            borderRadius: '4px',
            padding: '32px 40px',
            maxWidth: '640px',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: 'var(--font-ui)',
                fontSize: '0.95rem',
                letterSpacing: '0.08em',
                color: 'var(--p3r-red)',
              }}
            >
              <ArchiveIcon name="alert" size={16} />
              <span>Route anomaly</span>
            </span>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '3.5rem',
                color: 'var(--p3r-snow)',
                margin: '8px 0',
                lineHeight: 1.05,
              }}
            >
              SECTOR NOT FOUND
            </h1>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'rgba(240, 246, 255, 0.8)',
                lineHeight: 1.6,
                marginBottom: '24px',
              }}
            >
              The requested navigation coordinate does not exist or has been warped by Tartarus shadows.
            </p>
            <button
              type="button"
              className="p3r-back-btn"
              style={{ margin: '0 auto', fontSize: '1.2rem', padding: '10px 24px' }}
              onClick={() => {
                playSfx('confirm');
                onBackToMenu();
              }}
            >
              <span>&lt; RETREAT TO MAIN MENU</span>
            </button>

            {/* Additional Navigation Options */}
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  playSfx('hover');
                  setShowDetails(!showDetails);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--p3r-cyan)',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  textUnderlineOffset: '4px',
                  opacity: 0.8,
                  transition: 'opacity 0.2s'
                }}
                onMouseEnter={() => playSfx('hover')}
              >
                {showDetails ? 'HIDE NAVIGATION OPTIONS' : 'SHOW AVAILABLE SECTIONS'}
              </button>
            </div>

            {/* Available Navigation Options */}
            {showDetails && (
              <div style={{ marginTop: '20px', textAlign: 'left', maxWidth: '500px' }}>
                <div style={{ background: 'rgba(0, 210, 255, 0.05)', border: '1px solid rgba(0, 210, 255, 0.2)', borderRadius: '6px', padding: '16px' }}>
                  <h4 style={{ color: 'var(--p3r-cyan)', fontSize: '1.1rem', marginBottom: '12px' }}>AVAILABLE PORTFOLIO SECTIONS</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '8px', fontSize: '0.85rem' }}>
                    {ALL_MENU_DESTINATIONS.map((dest) => (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => {
                          playSfx('confirm');
                          onNavigate(dest.route);
                        }}
                        style={{
                          background: 'rgba(0, 210, 255, 0.1)',
                          border: '1px solid rgba(0, 210, 255, 0.3)',
                          borderRadius: '4px',
                          padding: '8px 12px',
                          color: 'var(--p3r-ice)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={() => playSfx('hover')}
                      >
                      <span>{dest.label}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('confirm');
                        onNavigate('/recruiter');
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'rgba(228, 71, 99, 0.12)',
                        border: '1px solid var(--p3r-red)',
                        borderRadius: '4px',
                        padding: '8px 12px',
                        color: 'var(--p3r-ice)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseEnter={() => playSfx('hover')}
                    >
                      <ArchiveIcon name="star" size={14} />
                      <span>Quick Profile</span>
                    </button>
                  </div>

                  <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.6)' }}>
                    <p>Use navigation buttons above to return to any available portfolio section.</p>
                    <p style={{ marginTop: '4px' }}>The curved arc menu provides the full navigation experience at the main hub.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </InternalPageLayout>
  );
};
