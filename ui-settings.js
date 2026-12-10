function formatLfdNrInput(inputField) {
	inputField.addEventListener('input', function () {
		let value = inputField.value;
		if (/^\d{15}$/.test(value)) {
			let trimmed = value.replace(/^0+/, '');
			inputField.value = trimmed.substring(0, 4);
			}
		});
	}
  
    function applyButtonStyles(normal, hover, text) {
      if (normal) document.documentElement.style.setProperty('--button-color', normal);
      if (hover)  document.documentElement.style.setProperty('--button-hover', hover);
      if (text)   document.documentElement.style.setProperty('--button-text', text);
    }

    function toggleSettings() {
      const s = document.getElementById("settings-overlay");
      s.classList.toggle("show");
    }

    // Klick außerhalb schließt das Overlay + Reload
    document.addEventListener("click", function(e) {
      const s = document.getElementById("settings-overlay");
      const btn = document.querySelector(".bottom-left-info button");
      if (s.classList.contains("show") && !s.contains(e.target) && !btn.contains(e.target)) {
        s.classList.remove("show");
        location.reload();
      }
    });

document.addEventListener("DOMContentLoaded", () => {
  const colorPickers = {
    btnColorPicker: "buttonColor",
    btnHoverColorPicker: "buttonHoverColor",
    btnTextColorPicker: "buttonTextColor"
  };

  // gespeicherte Werte laden oder Defaults
  const normal = localStorage.getItem("buttonColor") || "#9b9b9b";
  const hover  = localStorage.getItem("buttonHoverColor") || "#696969";
  const text   = localStorage.getItem("buttonTextColor") || "#ffffff";

  document.getElementById("btnColorPicker").value = normal;
  document.getElementById("btnHoverColorPicker").value = hover;
  document.getElementById("btnTextColorPicker").value = text;

  applyButtonStyles(normal, hover, text);

  // Änderungen speichern & anwenden
  Object.entries(colorPickers).forEach(([pickerId, storageKey]) => {
    const picker = document.getElementById(pickerId);
    picker.addEventListener("input", () => {
      const value = picker.value;
      localStorage.setItem(storageKey, value);

      const newNormal = document.getElementById("btnColorPicker").value;
      const newHover  = document.getElementById("btnHoverColorPicker").value;
      const newText   = document.getElementById("btnTextColorPicker").value;

      applyButtonStyles(newNormal, newHover, newText);
    });
  });

  // Reset
      document.getElementById("resetDefaultsBtn").addEventListener("click", () => {
        const defaults = {
          buttonColor: "#9b9b9b",
          buttonHoverColor: "#696969",
          buttonTextColor: "#ffffff"
        };
        Object.entries(defaults).forEach(([key, val]) => {
          localStorage.setItem(key, val);
        });
        document.getElementById("btnColorPicker").value = defaults.buttonColor;
        document.getElementById("btnHoverColorPicker").value = defaults.buttonHoverColor;
        document.getElementById("btnTextColorPicker").value = defaults.buttonTextColor;
        applyButtonStyles(defaults.buttonColor, defaults.buttonHoverColor, defaults.buttonTextColor);
      });
    });



