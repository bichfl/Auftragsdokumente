Dateistruktur
=============

index.html              Hauptseite und gemeinsames Layout
style.css               Gemeinsames Styling
app.js                  Gemeinsame Anwendungslogik, Profile und mobile Navigation
auftragsdokumente.html  HTML der linken Spalte
auftragsdokumente.js    Lädt die linke Spalte in index.html
rueckmeldung.html       HTML der rechten Spalte
rueckmeldung.js         Lädt die rechte Spalte in index.html

Beide Spalten werden beim Start parallel geladen. Erst danach werden die Profile
initialisiert. So sind die HTML-Elemente vorhanden, bevor die Anwendungslogik darauf
zugreift. Die mobile Navigation bleibt im gemeinsamen app.js, weil sie zwischen den
mobilen Ansichten wechselt.

Alle Dateien müssen im selben Ordner liegen. style.css bleibt zentral.
