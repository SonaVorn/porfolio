(() => {
  try {
    const saved = localStorage.getItem('sv-theme');
    if (saved === 'dark' || saved === 'light') document.documentElement.dataset.theme = saved;
  } catch (_) {}
})();
