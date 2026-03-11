import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { UrlInput } from './UrlInput';

describe('UrlInput', () => {
  it('renders the URL input form', () => {
    render(<UrlInput onSubmit={vi.fn()} />);
    expect(screen.getByTestId('url-input-form')).toBeInTheDocument();
    expect(screen.getByTestId('url-input')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load GTFS' })).toBeInTheDocument();
  });

  it('calls onSubmit with valid URL and derived title', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('url-input'), 'https://example.com/paris-metro.zip');
    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith('https://example.com/paris-metro.zip', 'paris-metro');
  });

  it('shows error for empty URL', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a URL');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows error for invalid URL format', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('url-input'), 'not-a-valid-url');
    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid URL');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows error for non-http protocol', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('url-input'), 'ftp://example.com/gtfs.zip');
    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(screen.getByRole('alert')).toHaveTextContent('URL must use http or https protocol');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('shows warning but still submits for non-.zip URL', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('url-input'), 'https://example.com/gtfs');
    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(screen.getByRole('status')).toHaveTextContent('URL does not end in .zip');
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith('https://example.com/gtfs', 'gtfs');
  });

  it('derives title from filename without .zip extension', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('url-input'), 'https://data.example.com/feeds/boston-transit.zip');
    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(onSubmit).toHaveBeenCalledWith(
      'https://data.example.com/feeds/boston-transit.zip',
      'boston-transit',
    );
  });

  it('uses fallback title when filename cannot be derived', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('url-input'), 'https://example.com/');
    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(onSubmit).toHaveBeenCalledWith('https://example.com/', 'GTFS Feed');
  });

  it('clears error when user types', async () => {
    const user = userEvent.setup();
    render(<UrlInput onSubmit={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(screen.getByTestId('url-input'), 'a');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<UrlInput onSubmit={vi.fn()} className="my-custom-class" />);
    expect(screen.getByTestId('url-input-form').className).toContain('my-custom-class');
  });

  it('trims whitespace from URL', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<UrlInput onSubmit={onSubmit} />);

    await user.type(screen.getByTestId('url-input'), '  https://example.com/gtfs.zip  ');
    await user.click(screen.getByRole('button', { name: 'Load GTFS' }));

    expect(onSubmit).toHaveBeenCalledWith('https://example.com/gtfs.zip', 'gtfs');
  });
});
