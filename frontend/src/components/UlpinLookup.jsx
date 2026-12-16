import { useState } from 'react';
import { describeValidation } from '../theme';

export default function UlpinLookup({ onLookup }) {
  const [query, setQuery] = useState('');
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || checking) return;
    setChecking(true);
    setError(null);
    try {
      const result = await onLookup(trimmed);
      setStatus(describeValidation(result));
    } catch (err) {
      setStatus(null);
      setError(err.message);
    } finally {
      setChecking(false);
    }
  };

  return (
    <section className="record-block lookup-block">
      <h3 className="record-heading">
        ULPIN lookup
        <span className="record-heading-count">14 / 18 char</span>
      </h3>
      <form className="lookup-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="lookup-input"
          value={query}
          onChange={(e) => setQuery(e.target.value.toUpperCase())}
          placeholder="KA0501…"
          aria-label="ULPIN code"
          spellCheck={false}
          autoComplete="off"
        />
        <button type="submit" className="lookup-submit" disabled={!query.trim() || checking}>
          {checking ? '…' : 'Check'}
        </button>
      </form>
      {error && <p className="lookup-status is-malformed">{error}</p>}
      {status && (
        <p className={`lookup-status is-${status.tone}`}>
          <b>{status.label}</b> · {status.detail}
        </p>
      )}
    </section>
  );
}
