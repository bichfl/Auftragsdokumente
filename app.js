	async function fetchJsonMitFallback(u1, u2) {
      try {
        const r1 = await fetch(u1);
        if (r1.ok) return await r1.json();
        const r2 = await fetch(u2);
        if (r2.ok) return await r2.json();
        throw new Error('Nicht gefunden');
      } catch (err) {
        throw err;
      }
    }
	


    Promise.all([window.auftragsdokumenteReady, window.rueckmeldungReady]).then(loadProfiles).catch(error => console.error('Komponenten konnten nicht geladen werden:', error));
	
	let changelogClickCount = 0;
  let clickTimeout;

  document.addEventListener("click", function(e) {
    if (e.target.closest("#readme-popup h2")) {
      changelogClickCount++;
      clearTimeout(clickTimeout);
      clickTimeout = setTimeout(() => { changelogClickCount = 0; }, 2000);

      if (changelogClickCount >= 8) {
        showEasterEgg();
        changelogClickCount = 0;
      }
    } else if (!e.target.closest("#readme-popup")) {
      changelogClickCount = 0;
    }
  });
  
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