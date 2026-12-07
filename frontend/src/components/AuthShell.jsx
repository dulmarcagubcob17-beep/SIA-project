// Login/Register layout from the design: big green circle with "Welcome" + site name, and a card on the right.
export default function AuthShell({ children, wide = false }) {
  return (
    <div className="auth-page">
      <div className="auth-circle" aria-hidden="true" />
      <div className="auth-hero">
        <h1 className="auth-welcome">Welcome</h1>
        <div className="auth-rule" aria-hidden="true"><span /><i>🐟</i><span /></div>
        <div className="auth-brand">IsdaPresyo</div>
        <div className="auth-tag">Fish Catch &amp; Price Board</div>
      </div>
      <div className={'auth-card' + (wide ? ' wide' : '')}>{children}</div>
    </div>
  );
}