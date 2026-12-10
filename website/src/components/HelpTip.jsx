export default function HelpTip({ label, children }) {
  return (
    <span className="help-tip" tabIndex="0" aria-label={label}>
      ?
      <span className="help-tip-content" role="tooltip">{children}</span>
    </span>
  );
}
