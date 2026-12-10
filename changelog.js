	async function toggleReadmePopup() {
      const popup = document.getElementById('readme-popup');
	  popup.style.color = '#000';
      if (popup.style.display === 'block') {
        popup.style.display = 'none';
        return;
      }
      try {
        popup.innerHTML = '<h2>CHANGELOG</h2><div>Lade...</div>';
        popup.style.display = 'block';

        // Zeitstempel anhängen, damit der Browser nicht cached
        const url = 'https://bichfl.github.io/Auftragsdokumente/README.md?t=' + Date.now();

        const res = await fetch(url);
        if (!res.ok) throw new Error('Fehler beim Laden der README.md');
        const text = await res.text();

        // Inhalt einfügen (HTML-Tags entschärfen)
        popup.innerHTML = '<h2>CHANGELOG</h2><div>' + text.replace(/</g, "&lt;") + '</div>';
      } catch (err) {
        popup.innerHTML = '<h2>CHANGELOG</h2><div>Fehler beim Laden: ' + err.message + '</div>';
      }
    }

    // Klick außerhalb schließt das Popup
    document.addEventListener('click', function(event) {
      const popup = document.getElementById('readme-popup');
      const version = document.querySelector('.version.clickable');
      if (popup.style.display === 'block' && !popup.contains(event.target) && !version.contains(event.target)) {
        popup.style.display = 'none';
      }
    });
	
