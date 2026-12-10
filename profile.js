    let profiles = {};
    async function loadProfiles() {
  try {
    profiles = await fetch("https://bichfl.github.io/Auftragsdokumente/profiles.JSON?t=" + Date.now())
  .then(r => {
    if (!r.ok) throw new Error("Profile konnten nicht geladen werden.");
    return r.json();
  });
  } catch (e) {
    console.error("Fehler beim Laden der Profile:", e);
    alert("Profile konnten nicht geladen werden.");
    return;
  }

  try {
    populateProfileSelectors();
    populateCustomProfileSettings();
    initUI();
  } catch (e) {
    console.error("Fehler nach dem Laden der Profile:", e);
  }
}
	
    function populateProfileSelectors() {
  ['mobileProfileSelector', 'desktopProfileSelector'].forEach(id => {
    const sel = document.getElementById(id);
    sel.innerHTML = '';

    // Normale Profile
    Object.entries(profiles).forEach(([key, prof]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = prof.displayName;
      sel.appendChild(opt);
    });

    // Benutzerdefiniertes Profil
    const opt = document.createElement('option');
    opt.value = 'custom';
    const savedName = localStorage.getItem('customProfileName') || 'Benutzerdefiniert';
    opt.textContent = savedName;
    sel.appendChild(opt);
  });

  // Name im Overlay setzen
  const input = document.getElementById('customProfileName');
  input.value = localStorage.getItem('customProfileName') || 'Benutzerdefiniert';
  input.addEventListener('input', () => {
    localStorage.setItem('customProfileName', input.value || 'Benutzerdefiniert');
    // Selektoren aktualisieren
    populateProfileSelectors();
  });
}

function populateCustomProfileSettings() {
    const container = document.getElementById("customProfileSettings");
    if (!container) return;
    container.innerHTML = '';

    const allButtons = new Set();
    Object.values(profiles).forEach(p => {
        if (Array.isArray(p.buttons)) {
            p.buttons.forEach(b => allButtons.add(b));
        }
    });

    const raw = localStorage.getItem("customProfileButtons");
    let saved;
    if (raw === null) {
        saved = Array.from(allButtons);
        localStorage.setItem("customProfileButtons", JSON.stringify(saved));
    } else {
        try {
            saved = JSON.parse(raw);
            if (!Array.isArray(saved)) saved = [];
        } catch (e) {
            saved = [];
        }
    }

    // Gespeicherte (aktivierte) Buttons in der Reihenfolge anzeigen
    saved.forEach(buttonName => {
        if (buttonName === "Fließfertigung") return;
        
        const label = document.createElement("div");
        label.classList.add("draggable-item");
        label.setAttribute("draggable", "true");

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.value = buttonName;
        cb.checked = true;
        cb.addEventListener("change", saveCustomProfile);

        label.appendChild(cb);
        label.append(" " + buttonName);

        label.addEventListener("dragstart", dragStart);
        label.addEventListener("dragover", dragOver);
        label.addEventListener("drop", dropItem);

        container.appendChild(label);
    });

    // Alle übrigen (nicht aktiven) Buttons anhängen
    Array.from(allButtons).forEach(buttonName => {
        if (buttonName === "Fließfertigung") return;
        if (!saved.includes(buttonName)) {
            const label = document.createElement("div");
            label.classList.add("draggable-item");
            label.setAttribute("draggable", "true");

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.value = buttonName;
            cb.checked = false;
            cb.addEventListener("change", saveCustomProfile);

            label.appendChild(cb);
            label.append(" " + buttonName);

            label.addEventListener("dragstart", dragStart);
            label.addEventListener("dragover", dragOver);
            label.addEventListener("drop", dropItem);

            container.appendChild(label);
        }
    });
}



    function saveCustomProfile() {
      const items = document.querySelectorAll("#customProfileSettings .draggable-item input[type=checkbox]");
      const selected = Array.from(items)
        .filter(cb => cb.checked)
        .map(cb => cb.value);

      localStorage.setItem("customProfileButtons", JSON.stringify(selected));
    }

    let draggedItem = null;

    function dragStart(e) {
      draggedItem = e.target;
      e.target.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
    }

    function dragOver(e) {
      e.preventDefault();
      const container = document.getElementById("customProfileSettings");
      const afterElement = getDragAfterElement(container, e.clientY);
      if (afterElement == null) {
        container.appendChild(draggedItem);
      } else {
        container.insertBefore(draggedItem, afterElement);
      }
    }

    function dropItem(e) {
      e.preventDefault();
      draggedItem.classList.remove("dragging");
      saveCustomProfile();
    }

    function getDragAfterElement(container, y) {
      const draggableElements = [...container.querySelectorAll(".draggable-item:not(.dragging)")];
      return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) {
          return { offset: offset, element: child };
        } else {
          return closest;
        }
      }, { offset: Number.NEGATIVE_INFINITY }).element;
    }
	
	function attachRightPanel(isMobile) {
  // Desktop-Komponenten werden durch die beiden separaten Komponenten-Skripte geladen.
  // Die mobile Rückmeldung wird weiterhin dynamisch in mobileContent aufgebaut.
}

function initUI() {
  const mobileInput = document.getElementById('mobileInputField');
  const desktopInput = document.getElementById('desktopInputField');

  if (mobileInput) formatLfdNrInput(mobileInput);
  if (desktopInput) formatLfdNrInput(desktopInput);

  if (istMobil()) {

    document.body.classList.add('mobile');
    document.getElementById('mobile-layout').style.display = 'block';

    attachRightPanel(true);

    const sel = document.getElementById('mobileProfileSelector');
    sel.value =
      localStorage.getItem('selectedMobileProfile') ||
      sel.options[0].value;

    loadMobileProfileButtons();

  } else {

    document.body.classList.add('desktop');
    document.getElementById('desktop-layout').style.display = 'block';

    attachRightPanel(false);

    const sel = document.getElementById('desktopProfileSelector');
    sel.value =
      localStorage.getItem('selectedDesktopProfile') ||
      sel.options[0].value;

    loadDesktopProfileButtons();
  }
}


function loadProfileButtons(profileKey, inputId, containerId, isDesktop) {
    // Falls das benutzerdefinierte Profil ausgewählt wurde, Passwort abfragen
    if (profileKey === "custom") {
        const korrektesPasswort = "Fertigung2026"; // Hier dein gewünschtes Passwort eintragen
        
        // Zuerst im localStorage nachsehen, ob das richtige Passwort bereits gespeichert ist
        let pw = localStorage.getItem("customProfilePassword");

        // Wenn kein Passwort gespeichert ist oder das gespeicherte Passwort falsch ist, abfragen
        if (pw !== korrektesPasswort) {
            pw = prompt("Bitte Passwort für das benutzerdefinierte Profil eingeben:");
            
            if (pw === korrektesPasswort) {
                // Wenn die Eingabe korrekt war, im localStorage für das nächste Mal merken
                localStorage.setItem("customProfilePassword", pw);
            } else {
                alert("Falsches Passwort! Zugriff verweigert.");
                
                // Zurücksetzen auf das erste normale Profil im Selektor
                const selId = isDesktop ? "desktopProfileSelector" : "mobileProfileSelector";
                const sel = document.getElementById(selId);
                if (sel && sel.options.length > 0) {
                    const fallbackValue = sel.options[0].value;
                    sel.value = fallbackValue;
                    localStorage.setItem(
                        isDesktop ? "selectedDesktopProfile" : "selectedMobileProfile",
                        fallbackValue
                    );
                    // Erneut laden mit dem Standardprofil
                    loadProfileButtons(fallbackValue, inputId, containerId, isDesktop);
                }
                return;
            }
        }
    }

    localStorage.setItem(
        isDesktop ? "selectedDesktopProfile" : "selectedMobileProfile",
        profileKey
    );

    const cont = document.getElementById(containerId);
    if (!cont) {
        console.error("Container nicht gefunden:", containerId);
        return;
    }
    cont.innerHTML = "";

    let buttons = [];
    if (profileKey === "custom") {
        buttons = JSON.parse(localStorage.getItem("customProfileButtons") || "[]");
    } else {
        const prof = profiles[profileKey];
        if (!prof) return;
        buttons = Array.isArray(prof.buttons) ? prof.buttons : [];
    }

    const allowedFliessfertigungProfiles = ["profile2", "profile3", "profile4"];

    buttons.forEach(name => {
        if (name === "Fließfertigung" && !allowedFliessfertigungProfiles.includes(profileKey)) {
            return;
        }

        const btn = document.createElement("button");
        btn.textContent = name;

        btn.onclick = () => {
            if (!isDesktop) {
                openMobileDocument(name);
                return;
            }

            const input = document.getElementById(inputId).value.trim();

            if (name.toLowerCase() === "anschlusspläne") {
                toggleAnschlussplaeneOverlay(true);
                return;
            }

            if (name.toLowerCase() === "dichtungswechsel") {
                toggleDichtungswechselOverlay(true);
                return;
            }

            let url = "";
            if (name === "Fließfertigung") {
                url = getFliessfertigungUrl(profileKey);
            } else if (name === "FSF_Beschriftung") {
                url = `https://peneder.sharepoint.com/sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/${input}_FSF_Beschriftung.pdf`;
            } else if (name === "FSF_Vorfertigung Etiketten") {
                url = `https://peneder.sharepoint.com/sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/${input}_FSF_Vorfertigung Etiketten.pdf`;
            } else {
                url = `https://peneder.sharepoint.com/:b:/r/sites/FSF-AluAuftragsdokumente/Freigegebene%20Dokumente/${input}_${name}.pdf?csf=1&web=1`;
            }

            if (url) {
                window.open(url, "_blank");
            }
        };

        cont.appendChild(btn);
    });
}



    function loadMobileProfileButtons() {
      loadProfileButtons(document.getElementById('mobileProfileSelector').value,
        'mobileInputField', 'mobileButtonContainer', false);
    }
    function loadDesktopProfileButtons() {
      loadProfileButtons(document.getElementById('desktopProfileSelector').value,
        'desktopInputField', 'desktopButtonContainer', true);
    }
