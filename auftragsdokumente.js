/* Lädt die HTML-Komponente Auftragsdokumente in die linke Spalte. */
window.auftragsdokumenteReady = fetch('hhttps://bichfl.github.io/Auftragsdokumente/auftragsdokumente.html?t=' + Date.now())
  .then(response => { if (!response.ok) throw new Error('Auftragsdokumente-Komponente konnte nicht geladen werden.'); return response.text(); })
  .then(html => { document.getElementById('desktopLeftPanelContainer').innerHTML = html; })
  .catch(error => { console.error(error); document.getElementById('desktopLeftPanelContainer').textContent = error.message; throw error; });
