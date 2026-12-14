/* Lädt die HTML-Komponente Rückmeldung und Qualitätsmeldung in die rechte Spalte. */
window.rueckmeldungReady = fetch('https://github.com/bichfl/Auftragsdokumente/rueckmeldung.html?t=' + Date.now())
  .then(response => { if (!response.ok) throw new Error('Rückmeldungs-Komponente konnte nicht geladen werden.'); return response.text(); })
  .then(html => { document.getElementById('desktopRightPanelContainer').innerHTML = html; })
  .catch(error => { console.error(error); document.getElementById('desktopRightPanelContainer').textContent = error.message; throw error; });
