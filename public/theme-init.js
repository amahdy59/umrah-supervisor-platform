try {
  const scheme = localStorage.getItem('umrah_color_scheme');
  if (scheme === 'dark' || scheme === 'light') {
    document.querySelector('meta[name="color-scheme"]').content = scheme;
  }
} catch {
  // System theme remains active if preference storage is unavailable.
}
