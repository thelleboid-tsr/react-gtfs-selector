import { useState, useCallback } from 'react';

export interface UrlInputProps {
  onSubmit: (url: string, title: string) => void;
  className?: string;
}

function isValidUrl(urlString: string): boolean {
  try {
    const url = new URL(urlString);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractTitle(urlString: string): string {
  try {
    const url = new URL(urlString);
    const pathname = url.pathname;
    const filename = pathname.split('/').pop();
    if (filename) {
      // Remove .zip extension if present
      const name = filename.replace(/\.zip$/i, '');
      if (name) return name;
    }
  } catch {
    // Fall through to default
  }
  return 'GTFS Feed';
}

export function UrlInput({ onSubmit, className }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setWarning(null);

      const trimmedUrl = url.trim();

      if (!trimmedUrl) {
        setError('Please enter a URL');
        return;
      }

      if (!isValidUrl(trimmedUrl)) {
        // Check if it's a valid URL structure but wrong protocol
        try {
          new URL(trimmedUrl);
          setError('URL must use http or https protocol');
        } catch {
          setError('Please enter a valid URL');
        }
        return;
      }

      // Non-blocking warning for non-.zip URLs
      if (!trimmedUrl.toLowerCase().endsWith('.zip')) {
        setWarning('URL does not end in .zip — this might not be a valid GTFS file');
      }

      const title = extractTitle(trimmedUrl);
      onSubmit(trimmedUrl, title);
    },
    [url, onSubmit],
  );

  return (
    <form
      className={`rgs-url-input ${className ?? ''}`.trim()}
      onSubmit={handleSubmit}
      data-testid="url-input-form"
    >
      <label className="rgs-url-input__label" htmlFor="gtfs-url-input">
        Enter the URL of a GTFS .zip file
      </label>
      <input
        id="gtfs-url-input"
        className={`rgs-url-input__field ${error ? 'rgs-url-input__field--error' : ''}`}
        type="text"
        placeholder="https://example.com/gtfs.zip"
        value={url}
        onChange={(e) => {
          setUrl(e.target.value);
          setError(null);
          setWarning(null);
        }}
        aria-describedby={error ? 'url-error' : warning ? 'url-warning' : undefined}
        data-testid="url-input"
      />
      {error && (
        <p id="url-error" className="rgs-url-input__error" role="alert">
          {error}
        </p>
      )}
      {warning && !error && (
        <p id="url-warning" className="rgs-url-input__warning" role="status">
          {warning}
        </p>
      )}
      <div className="rgs-url-input__actions">
        <button type="submit" className="rgs-url-input__button">
          Load GTFS
        </button>
      </div>
    </form>
  );
}
