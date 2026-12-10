/* Lädt die HTML-Komponente Auftragsdokumente in die linke Spalte. */
window.auftragsdokumenteReady = fetch('auftragsdokumente.html?t=' + Date.now())
  .then(response => { if (!response.ok) throw new Error('Auftragsdokumente-Komponente konnte nicht geladen werden.'); return response.text(); })
  .then(html => { document.getElementById('desktopLeftPanelContainer').innerHTML = html; })
  .catch(error => { console.error(error); document.getElementById('desktopLeftPanelContainer').textContent = error.message; throw error; });

    async function suchAnschlussplaene() {
      const nr = document.getElementById('anschlussSuche').value.trim();
      if (!nr) return alert('Bitte eine Artikelnummer eingeben.');
      const t = Date.now();
      try {
        const daten = await fetchJsonMitFallback(
          `https://bichfl.github.io/Auftragsdokumente/PIN-Belegung.json?t=${t}`,
          `https://bichfl.github.io/Auftragsdokumente/PIN-Belegung.JSON?t=${t}`
        );
        const ein = daten.find(d => d.ArtNR === nr);
        if (!ein) return alert('Artikelnummer nicht gefunden.');
        const pdfUrl = `https://peneder.sharepoint.com/:b:/r//sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/PIN-Belegung/${ein.Pfad}/${encodeURIComponent(ein.Dokument)}.pdf#zoom=500`;
        window.open(pdfUrl,'_blank');
      } catch(e){ alert(e.message); }
    }
    function toggleOverlay() {
  const o = document.getElementById('overlay');

  if (!o.classList.contains('show')) {
    populateOverlayButtons();
    o.style.display = 'flex';
    requestAnimationFrame(() => {
      o.classList.add('show');
    });
  } else {
    o.classList.remove('show');
    setTimeout(() => {
      o.style.display = 'none';
    }, 400);
  }
}
    function populateOverlayButtons() {
      const con = document.querySelector('.overlay-buttons');
      con.innerHTML='';
      const isMob = document.body.classList.contains('mobile');
      const sel = document.getElementById(isMob ? 'mobileProfileSelector' : 'desktopProfileSelector');
      const profileKey = sel.value;
      let buttons = [];
      if (profileKey === "custom") {
        buttons = JSON.parse(localStorage.getItem("customProfileButtons") || "[]");
      } else {
        buttons = profiles[profileKey].buttons;
      }
	  const allowedFliessfertigungProfiles = ["profile2","profile3","profile4"];
      buttons.forEach(name => {
		if (name === "Fließfertigung" && !allowedFliessfertigungProfiles.includes(profileKey)) {
		  return;
		}
        const b = document.createElement('button');
        b.textContent = name;
        b.onclick = () => openAccessMail(name);
        con.appendChild(b);
      });
    }
    function openAccessMail(btnName) {
  // 1. Die laufende Nummer korrekt auslesen
  const nrElement = getLaufendeNummer();
  // Falls es ein HTML-Input ist .value nutzen, andernfalls direkt den Wert nehmen
  const nr = (nrElement && nrElement.value ? nrElement.value : nrElement || "").toString().trim();
  
  // 2. Positionsnummer auslesen
  const posInput = document.getElementById('posInputField');
  const pos = posInput ? posInput.value.trim() : "";
  
  let fehler = [];

  // Validierung: Prüfen ob die Pflichtfelder befüllt sind
  if (!nr) fehler.push("Laufende Nummer");
  if (!pos) fehler.push("Positionsnummer");

  // Wenn Felder fehlen: Fehlermeldung anzeigen und abbrechen
  if (fehler.length > 0) {
    alert("Bitte folgende Felder ausfüllen:\n\n- " + fehler.join("\n- "));
    return; 
  }

  // 3. E-Mail generieren (wird erst ausgeführt, wenn nr und pos befüllt sind)
  const subj = encodeURIComponent('fehlende Dokumente zu ' + nr);
  const body = encodeURIComponent(
    `Zur laufenden Nummer "${nr}", Position "${pos}" fehlt folgendes Dokument:\n\n"${btnName}"\n\nBitte legt das Dokument ab.`
  );
  
  const url = `https://outlook.office365.com/mail/deeplink/compose?to=ok.alu@peneder.com&subject=${subj}&body=${body}`;
	  window.open(url, '_blank');
	}

    function getLaufendeNummer() {
      const mi = document.getElementById('mobileInputField');
      const di = document.getElementById('desktopInputField');
      if (mi && mi.offsetParent !== null) return mi.value;
      return di ? di.value : (mi ? mi.value : '');
    }
    function istMobil() {
      const ua = navigator.userAgent;
      const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
      const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const small = window.innerWidth <= 768;
      return [mobileUA, touch, small].filter(Boolean).length >= 2;
    }
    function getFormattedDate() {
      const d = new Date();
      return `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;
    }
    function getFliessfertigungUrl(profile) {
      const date = getFormattedDate();
      const base = 'https://peneder.sharepoint.com/:b:/r/sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/Fließfertigung/';
      switch(profile) {
        case 'profile2': return `${base}Lager/${date}.pdf?csf=1&web=1`;
        case 'profile3': return `${base}Stabbearbeitung/${date}.pdf?csf=1&web=1`;
        case 'profile4': return `${base}Stabbearbeitung/${date}.pdf?csf=1&web=1`;
        case 'profile5': return `${base}Türstabmontage/${date}.pdf?csf=1&web=1`;
        case 'profile6': return `${base}Verklebung/${date}.pdf?csf=1&web=1`;
        case 'profile7': return `${base}Zusammenbau/${date}.pdf?csf=1&web=1`;
        case 'profile8': return `${base}Verglasung/${date}.pdf?csf=1&web=1`;
        case 'profile9': return `${base}Sonder/${date}.pdf?csf=1&web=1`;
        default: return null;
      }
    }
	function toggleAnschlussplaeneOverlay(show) {
	  const o = document.getElementById('anschlussplaene-overlay');
	  if (show) {
		o.style.display = 'flex';
		requestAnimationFrame(() => {
		  o.classList.add('show');
		});
	  } else {
		o.classList.remove('show');
		setTimeout(() => {
		  o.style.display = 'none';
		}, 400);
	  }
	}
    function closeAnschlussplaeneOverlay() {
      toggleAnschlussplaeneOverlay(false);
    }
    document.addEventListener('click', event => {
      const o = document.getElementById('overlay');
      // Falls der Button, der das Overlay öffnet, eine bestimmte Klasse oder ID hat, hier prüfen.
      // Die CSS-Klasse "show" stellt sicher, dass das Overlay gerade offen ist.
      if (o && o.classList.contains('show') && !o.contains(event.target)) {
        // Überprüfen, ob der Klick auf einen Button ging, der das Popup öffnet (damit es nicht sofort wieder schließt)
        const openBtnMobile = document.getElementById('mobileButtonContainer');
        const openBtnDesktop = document.getElementById('desktopButtonContainer');
        
        if ((openBtnMobile && openBtnMobile.contains(event.target)) || (openBtnDesktop && openBtnDesktop.contains(event.target))) {
          return; // Klick kam von den normalen Profil-Buttons, breche ab
        }
        
        toggleOverlay();
      }
    });
    document.addEventListener('click', event => {
	  const popup = document.getElementById('anschlussplaene-overlay');

	  if (
		popup.classList.contains('show') &&
		!popup.contains(event.target)
	  ) {
		toggleAnschlussplaeneOverlay(false);
	  }
	});



function openMobileDocument(name) {

  const input =
    document.getElementById('mobileInputField')
      .value.trim();

  if (name.trim().toLowerCase() === 'anschlusspläne') {
    toggleAnschlussplaeneOverlay(true);
    return;
  }

  if (name.trim().toLowerCase() === 'dichtungswechsel') {
    toggleDichtungswechselOverlay(true);
    return;
  }

  const profileKey =
    document.getElementById('mobileProfileSelector').value;

  let url;

  if (name === 'Fließfertigung') {

    url = getFliessfertigungUrl(profileKey);

  } else if (name === 'FSF_Beschriftung') {

    url =
      `https://peneder.sharepoint.com/sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/${input}_FSF_Beschriftung.pdf`;

  } else if (name === 'FSF_Vorfertigung Etiketten') {

    url =
      `https://peneder.sharepoint.com/sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/${input}_FSF_Vorfertigung Etiketten.pdf`;

  } else {

    url =
      `https://peneder.sharepoint.com/:b:/r/sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/${input}_${name}.pdf?csf=1&web=1`;

  }

  if (url) {
    window.open(url, '_blank');
  }
}
