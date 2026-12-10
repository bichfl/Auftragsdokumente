/* Lädt die HTML-Komponente Rückmeldung und Qualitätsmeldung in die rechte Spalte. */
window.rueckmeldungReady = fetch('rueckmeldung.html?t=' + Date.now())
  .then(response => { if (!response.ok) throw new Error('Rückmeldungs-Komponente konnte nicht geladen werden.'); return response.text(); })
  .then(html => { document.getElementById('desktopRightPanelContainer').innerHTML = html; })
  .catch(error => { console.error(error); document.getElementById('desktopRightPanelContainer').textContent = error.message; throw error; });

document.addEventListener("DOMContentLoaded", () => {
    const toggleField = document.getElementById("qmPriorityToggle");
    
    // Die beiden Label-Texte anhand ihrer IDs greifen
    const labelHinweis = document.getElementById("lblHinweis");
    const labelHandlungsbedarf = document.getElementById("lblHandlungsbedarf");

    if (toggleField && labelHinweis && labelHandlungsbedarf) {
        function aktualisiereFettdruck() {
            if (toggleField.checked) {
                // Handlungsbedarf ist aktiv (Regler rechts)
                labelHandlungsbedarf.style.fontWeight = "bold";
                labelHinweis.style.fontWeight = "normal";
            } else {
                // Hinweis ist aktiv (Regler links)
                labelHandlungsbedarf.style.fontWeight = "normal";
                labelHinweis.style.fontWeight = "bold";
            }
        }

        // Auf Änderungen des Schiebereglers reagieren
        toggleField.addEventListener("change", aktualisiereFettdruck);

        // Initialen Zustand beim Laden der Anwendung setzen
        aktualisiereFettdruck();
    }
});


function sendQualitaetsmeldung() {
    // 1. Eingabefelder für laufende Nummer abfragen (Desktop oder Mobil)
    const desktopInput = document.getElementById("desktopInputField");
    const mobileInput = document.getElementById("mobileInputField");
    
    let lfdNr = "";
    if (desktopInput && desktopInput.value.trim()) {
        lfdNr = desktopInput.value.trim();
    } else if (mobileInput && mobileInput.value.trim()) {
        lfdNr = mobileInput.value.trim();
    }

    // Andere Felder auslesen
    const posNrField = document.getElementById("qmPosInputField");
    const errorField = document.getElementById("qmDescriptionField");
    const toggleField = document.getElementById("qmPriorityToggle");

    const posNr = posNrField ? posNrField.value.trim() : "";
    const error = errorField ? errorField.value.trim() : "";

    // 2. Status und Betreff-Präfix anhand des Schiebereglers bestimmen
    let statusText = "Hinweis";
    let betreffPrefix = "Hinweismeldung";

    if (toggleField && toggleField.checked) {
        statusText = "Handlungsbedarf";
        betreffPrefix = "Handlungsbedarf";
    }

    // 3. Validierung der Pflichtfelder
    let fehler = [];
    if (!lfdNr) fehler.push("Laufende Nummer");
    if (!posNr) fehler.push("Positionsnummer");
    if (!error) fehler.push("Problembeschreibung");

    if (fehler.length > 0) {
        alert("Folgende Daten fehlen noch:\n\n- " + fehler.join("\n- "));
        return;
    }

    // 4. E-Mail Parameter vorbereiten
    const recipients = "qualitaet@peneder.com";

    // Betreff: Nutzt jetzt die neuen Bezeichnungen
    const subject = encodeURIComponent(`ALU - [${betreffPrefix}] - ${lfdNr} - Fehlermeldung Fertigung`);
    
    // Mailtext
    const body = encodeURIComponent(
        `Hallo,\n\n` +
        `in der Fertigung ist ein Problem aufgetreten.\n\n` +
        `Status: ${betreffPrefix}\n` +
        `Auftrag: ${lfdNr}\n` +
		`Pos.Nr.: ${posNr}\n\n` +
        `Problembeschreibung:\n${error}\n\n`
    );

    window.open(
        `https://outlook.office365.com/mail/deeplink/compose?to=${recipients}&subject=${subject}&body=${body}`,
        "_blank"
    );
}


function showMobileMainMenu() {
  document.getElementById("mobileContent").innerHTML = `
    <button class="mobile-main-btn" onclick="showAuftragsdokumente()">
      Auftragsdokumente
    </button>

    <button class="mobile-main-btn" onclick="showRueckmeldung()">
      Rückmeldung
    </button>

    <button class="mobile-main-btn" onclick="showQualitaetsmeldung()">
      Qualitätsmeldung
    </button>
  `;
}

function showAuftragsdokumente() {

    document.getElementById("mobileContent").innerHTML = `
        <button class="mobile-back-btn"
                onclick="showMobileMainMenu()">
            ← Zurück
        </button>

        <div id="mobileContent">
		  <div id="mobileButtonContainer"></div>
		</div>
    `;

    // Profilbuttons mit der bestehenden Funktion erzeugen
    const profile =
    localStorage.getItem("selectedMobileProfile") ||
    document.getElementById("mobileProfileSelector").value;

loadProfileButtons(
    profile,
    "mobileInputField",
    "mobileButtonContainer",
    false
);

    // Buttons für die mobile Ansicht anpassen
    document.querySelectorAll("#mobileButtonContainer button").forEach(btn => {
        btn.classList.add("mobile-doc-btn");
    });
}

function showRueckmeldung() {
  document.getElementById("mobileContent").innerHTML = `
    <button class="mobile-back-btn" onclick="showMobileMainMenu()">
      ← Zurück
    </button>

    <button class="mobile-doc-btn" onclick="toggleOverlay()">
      fehlendes Dokument anfordern
    </button>

    <button class="mobile-doc-btn" onclick="toggleDichtungswechselOverlay(true)">
      Dichtungswechsel
    </button>
  `;
}

function showQualitaetsmeldung() {

  document.getElementById("mobileContent").innerHTML = `
    <button class="mobile-back-btn"
            onclick="showMobileMainMenu()">
      ← Zurück
    </button>

    <div class="global-qm-container">

      <div class="qm-header-row">

        <input type="text"
               id="qmPosInputField"
               placeholder="Pos.Nr.">

        <div class="qm-toggle-container">

          <span id="lblHinweis"
                data-text="Hinweis"
                class="qm-label">
            Hinweis*
          </span>

          <label class="qm-switch">
            <input type="checkbox"
                   id="qmPriorityToggle">
            <span class="qm-slider"></span>
          </label>

          <span id="lblHandlungsbedarf"
                data-text="Handlungsbedarf"
                class="qm-label">
            Handlungsbedarf**
          </span>

        </div>

      </div>

      <div class="input-group">
        <textarea id="qmDescriptionField"
                  rows="8"
                  placeholder="Problembeschreibung"></textarea>
      </div>

      <button class="qm-send-btn"
              onclick="sendQualitaetsmeldung()">
        Senden
      </button>

      <span class="qm-hint-text">
        * Auftrag läuft - Weiterarbeit möglich
      </span>

      <span class="qm-hint-text">
        ** Auftrag steht - Weiterarbeit NICHT möglich
      </span>

    </div>
  `;

  // Umschalter initialisieren
  const toggle = document.getElementById("qmPriorityToggle");
  const lblHinweis = document.getElementById("lblHinweis");
  const lblHandlungsbedarf = document.getElementById("lblHandlungsbedarf");

  function aktualisieren() {
    if (toggle.checked) {
      lblHandlungsbedarf.style.fontWeight = "bold";
      lblHinweis.style.fontWeight = "normal";
    } else {
      lblHinweis.style.fontWeight = "bold";
      lblHandlungsbedarf.style.fontWeight = "normal";
    }
  }

  toggle.addEventListener("change", aktualisieren);
  aktualisieren();
}