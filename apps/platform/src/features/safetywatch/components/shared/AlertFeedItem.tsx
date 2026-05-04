type FeedType = 'fire' | 'smoke' | 'ppe' | 'ok';

interface AlertFeedItemProps {
  type: FeedType;
  event: string;
  location: string;
  time: string;
}

const TYPE_STYLES: Record<FeedType, { bg: string; color: string; letter: string }> = {
  fire:  { bg: '#FEE2E2', color: '#991B1B', letter: 'F' },
  smoke: { bg: '#FEF3C7', color: '#92400E', letter: 'S' },
  ppe:   { bg: '#DBEAFE', color: '#1E40AF', letter: 'P' },
  ok:    { bg: '#DCFCE7', color: '#166534', letter: '✓' },
};

export function AlertFeedItem({ type, event, location, time }: AlertFeedItemProps) {
  const { bg, color, letter } = TYPE_STYLES[type];
  return (
    <div
      className="sw-feed-row"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '5px 0',
        borderBottom: '0.5px solid var(--sw-border)',
      }}
    >
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: 6,
          background: bg,
          color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 10,
          fontWeight: 700,
          flexShrink: 0,
          fontFamily: 'var(--sw-font-mono)',
        }}
      >
        {letter}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, color: 'var(--sw-text-1)', fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {event}
        </div>
        <div className="sw-mono" style={{ fontSize: 10, color: 'var(--sw-text-3)' }}>
          {location}
        </div>
      </div>
      <span className="sw-mono" style={{ fontSize: 10, color: 'var(--sw-text-3)', flexShrink: 0 }}>{time}</span>
    </div>
  );
}
