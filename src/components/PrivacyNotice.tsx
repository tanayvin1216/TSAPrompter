// PrivacyNotice — persistent footer bar, always visible
// Extracted from App.tsx shell to make it a standalone component

export default function PrivacyNotice() {
  return (
    <footer
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '6px 24px',
        backgroundColor: '#12121F',
        borderTop: '1px solid #2A2A3E',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          backgroundColor: '#00FF88',
          flexShrink: 0,
        }}
        aria-hidden="true"
      />
      <p
        style={{
          fontFamily: '"JetBrains Mono", "Courier New", monospace',
          fontSize: '11px',
          color: '#E0E0E0',
          opacity: 0.6,
        }}
      >
        All processing happens locally in your browser. No data is sent to any server.
      </p>
    </footer>
  )
}
