(() => {
  const key = 'life-toolkit.theme';
  let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try { const saved = localStorage.getItem(key); if (['dark', 'light'].includes(saved)) theme = saved; } catch {}
  const button = document.getElementById('theme');
  function apply() {
    document.documentElement.dataset.theme = theme;
    button.textContent = theme === 'dark' ? '切換淺色模式' : '切換深色模式';
    button.setAttribute('aria-label', button.textContent);
  }
  button.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark'; apply();
    try { localStorage.setItem(key, theme); } catch {}
  });
  apply();
})();
