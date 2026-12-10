// Dichtungswechsel: Overlay, Daten und Rückmeldung per E-Mail

  function toggleDichtungswechselOverlay(show) {
    const o = document.getElementById('dichtungswechsel-overlay');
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

  function closeDichtungswechselOverlay() {
	  const posInput = document.getElementById("pos");
	  const serieSelect = document.getElementById("serieSelect");
	  const daSelect = document.getElementById("daSelect");
	  const diSelect = document.getElementById("diSelect");
	  const eiSelect = document.getElementById("eiSelect");
	  posInput.value = "";
	  serieSelect.value = "";
	  serieSelect.disabled = true;
	  daSelect.innerHTML = '<option value="">Dichtung außen</option>';
	  daSelect.disabled = true;
	  diSelect.innerHTML = '<option value="">Dichtung innen</option>';
	  diSelect.disabled = true;
	  eiSelect.innerHTML = '<option value="">Ersatzdichtung innen</option>';
	  eiSelect.disabled = true;
	  toggleDichtungswechselOverlay(false);
	}
  
  document.addEventListener('click', event => {
    const popup = document.getElementById('dichtungswechsel-overlay');

    if (
	  popup.classList.contains('show') &&
      !popup.contains(event.target)
    ) {
      closeDichtungswechselOverlay();
    }
  });



let dichtungen = {};

async function loadGaskets() {
  const urlJSON = "https://bichfl.github.io/Auftragsdokumente/gaskets.JSON?t=" + Date.now();
  const urljson = "https://bichfl.github.io/Auftragsdokumente/gaskets.json?t=" + Date.now();

  try {
    let res = await fetch(urlJSON);
    if (!res.ok) res = await fetch(urljson);

    dichtungen = await res.json();
    populateSerieDropdown();
  } catch (e) {
    console.error(e);
    alert("Fehler beim Laden der Dichtungsdaten!");
  }
}

function populateSerieDropdown() {
  const serieSelect = document.getElementById("serieSelect");
  if (!serieSelect) return;

  serieSelect.innerHTML = '<option value="" selected>Serie wählen</option>';

  Object.keys(dichtungen).forEach(serie => {
    const opt = document.createElement("option");
    opt.value = serie;
    opt.textContent = serie;
    serieSelect.appendChild(opt);
  });
}

// Event Listener erst nach DOM laden
document.addEventListener("DOMContentLoaded", () => {

  const posInput = document.getElementById("pos");
  const serieSelect = document.getElementById("serieSelect");
  const daSelect = document.getElementById("daSelect");
  const diSelect = document.getElementById("diSelect");
  const eiSelect = document.getElementById("eiSelect");

  if (!posInput) return; // wichtig!

  loadGaskets();

  posInput.addEventListener("input", () => {
    const filled = posInput.value.trim() !== "";
    serieSelect.disabled = !filled;

    if (!filled) {
      serieSelect.value = "";
      daSelect.disabled = true;
      diSelect.disabled = true;
      eiSelect.disabled = true;
    }
  });

  serieSelect.addEventListener("change", () => {
    daSelect.innerHTML = '<option value="">Dichtung außen</option>';
    diSelect.innerHTML = '<option value="">Dichtung innen</option>';
    eiSelect.innerHTML = '<option value="">Ersatzdichtung innen</option>';

    daSelect.disabled = false;
    diSelect.disabled = true;
    eiSelect.disabled = true;

    const serie = serieSelect.value;
    if (!serie) return;

    Object.keys(dichtungen[serie]).forEach(da => {
      const opt = document.createElement("option");
      opt.value = da;
      opt.textContent = da;
      daSelect.appendChild(opt);
    });
  });

  daSelect.addEventListener("change", () => {
    diSelect.innerHTML = '<option value="">Dichtung innen</option>';
    eiSelect.innerHTML = '<option value="">Ersatzdichtung innen</option>';

    diSelect.disabled = false;
    eiSelect.disabled = true;

    const serie = serieSelect.value;
    const da = daSelect.value;

    Object.keys(dichtungen[serie][da]).forEach(di => {
      const opt = document.createElement("option");
      opt.value = di;
      opt.textContent = di;
      diSelect.appendChild(opt);
    });
  });

  diSelect.addEventListener("change", () => {
    eiSelect.innerHTML = '<option value="">Ersatzdichtung innen</option>';
    eiSelect.disabled = false;

    const serie = serieSelect.value;
    const da = daSelect.value;
    const di = diSelect.value;

    dichtungen[serie][da][di].forEach(ei => {
      const opt = document.createElement("option");
      opt.value = ei;
      opt.textContent = ei;
      eiSelect.appendChild(opt);
    });
  });

});

// Mail senden
function senden() {
  const nr = getLaufendeNummer().trim();
  const pos = document.getElementById("pos").value.trim();
  const serie = document.getElementById("serieSelect").value.trim();
  const da = document.getElementById("daSelect").value.trim();
  const di = document.getElementById("diSelect").value.trim();
  const ei = document.getElementById("eiSelect").value.trim();

  let fehler = [];

  if (!nr) fehler.push("Laufende Nummer");
  if (!pos) fehler.push("Positionsnummer");
  if (!serie) fehler.push("Serie");
  if (!da) fehler.push("Dichtung außen");
  if (!di) fehler.push("Dichtung innen");
  if (!ei) fehler.push("Ersatzdichtung innen");

  if (fehler.length > 0) {
    alert("Bitte folgende Felder ausfüllen:\n\n- " + fehler.join("\n- "));
    return; // <-- wichtig: nur return
  }

  // erst hier Mail erzeugen
  const recipients = "ok.alu@peneder.com,logikalsupport@peneder.com,lager_aluglas@peneder.com";

  const subject = encodeURIComponent("Verglasungsdichtung innen geändert");

  const body = encodeURIComponent(
	`Hallo,\n\n` +
	`bei laufender Nummer ${nr}, Position ${pos} wurde eine andere Dichtung verwendet als in LogiKal generiert.\n\n` +
	`Dichtung lt. LogiKal: ${di}\n` +
	`verwendete Dichtung: ${ei}\n\n` +
	`Warenwirtschaft: Dichtung für Seitenteile im Montagepaket tauschen\n` +
	`OK.-Büro: Buchung im Infor korrigieren`
  );	

  window.open(
    `https://outlook.office365.com/mail/deeplink/compose?to=${recipients}&subject=${subject}&body=${body}`,
    "_blank"
  );
}

