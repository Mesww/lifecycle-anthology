(() => {
  try {
    const theme = window.localStorage.getItem('lifecycle-theme')
    if (theme === 'light' || theme === 'dark') {
      document.documentElement.dataset.theme = theme
    }
  } catch {
    // Storage may be disabled; CSS will use the current system preference.
  }
})()
