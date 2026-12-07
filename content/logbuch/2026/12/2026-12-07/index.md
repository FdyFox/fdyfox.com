---
title: "07.12.2026"
date: 2026-12-07T23:00:00+01:00
tags: ["familie", "gesundheit", "smarthome", "gaming"]
draft: false
---

Ein Montag mit zwei Türchen, einem weiterhin kranken Robin, einem ersten Arbeitstag mit viel Nachholbedarf, einer neuen Firmware für einen alten Echo Dot und zwei neuen Leveln in WoW.

## Türchen Nummer sieben: Schnüre und ein Computer

Nach der [Mütze und Jack O'Neill von gestern](/logbuch/2026-12-06/#türchen-nummer-sechs-mütze-und-namensschild) gab es heute im Hitschies-Kalender wieder etwas zum Naschen: "Schnüre". Im Stargate-Kalender wartete erneut eine Figur auf mich, diesmal samt Arbeitsplatz am Computer. Vermutlich ist es Catherine Langford - ein Namensschild wie gestern gibt es diesmal leider nicht.

![Die Figur aus dem siebten Stargate-Türchen](stargate_tuerchen_7.jpg#center&height=500)

## Robin: Das Fieber bleibt hartnäckig

Robin hat heute länger geschlafen, ist aber leider [immer noch krank](/logbuch/2026-12-06/#robin-eine-anstrengende-nacht). Das Fieber will einfach nicht verschwinden, und entsprechend matt ist er auch. Morgen bleibt er deshalb auf jeden Fall noch einmal zu Hause.

Umso besser, dass die Oma [noch bei uns geblieben ist](/logbuch/2026-12-06/#sonja-fährt-die-oma-bleibt) und sich um ihn kümmern kann!

## Arbeit: Aufholen nach der Pause

Für mich selbst war heute der erste Arbeitstag nach meiner [Krankschreibung](/logbuch/2026-11-25/#ab-zum-hausarzt). In der Zwischenzeit war natürlich einiges liegen geblieben, und so hatte ich erst einmal gut damit zu tun, E-Mails und alles andere aufzuholen.

## Smarthome: Neue Firmware für den alten Echo Dot

Gegen Abend habe ich mich dann mit meinem alten Amazon Echo Dot der 2. Generation beschäftigt. Statt Alexa lief darauf bisher die Custom-Firmware [EchoMuse](https://github.com/wilbowes/EchoMuse). Die habe ich heute durch [echo-dot-assist](https://github.com/Gamer92000/echo-dot-assist) ersetzt.

Beide Projekte verfolgen dasselbe Ziel: Sie machen aus dem Echo einen Sprachassistenten für Home Assistant, ganz ohne Amazon-Cloud. Der Weg dorthin ist allerdings ein anderer. EchoMuse ersetzt Amazons Software fast komplett durch ein eigenes kleines Linux und braucht zusätzlich einen "Controller", der als Add-on in Home Assistant oder als Docker-Container läuft und die Echos verwaltet.

Bei echo-dot-assist bleibt dagegen das erhalten, was der Echo schon immer gut konnte: Amazons Mikrofonverarbeitung und die Erkennung des Aktivierungsworts. Nur Alexa selbst fliegt raus, und eine Firewall sperrt die Verbindung zu Amazon. An ihre Stelle tritt ein kleiner Dienst direkt auf dem Gerät, den Home Assistant als ESPHome-Gerät erkennt - ohne Add-on und ohne YAML. Die Einstellungen liegen auf einer Webseite, die der Echo selbst bereitstellt.

Genau diese Art, wie das Ganze läuft, war für mich der wichtigste Grund für den Wechsel. Dazu kommen die Features, zum Beispiel:

- **Drop In:** Gespräche von Echo zu Echo, nur über das eigene Netzwerk
- **Bluetooth:** Lautsprecher und Freisprecheinrichtung fürs Handy
- **Lichtring und Tasten:** lassen sich in Automatisierungen verwenden, auch mit eigenen Animationen
- **Geräuscherkennung:** reagiert etwa auf Rauchmelder oder Glasbruch, direkt auf dem Gerät

Falls du auch noch einen alten Echo in der Schublade hast: Probier es ruhig mal aus! Beim Echo Dot der 2. Generation reicht dafür ein Micro-USB-Kabel, löten musst du nichts, und nach dem Entsperren führt dich ein Skript durch die Installation. Ein kleines Restrisiko bleibt bei so einer Bastelei natürlich immer, aber in der Schublade bringt der Echo schließlich auch niemandem etwas :)

## WoW: Zwei Level weiter

Auch in WoW ging es heute weiter. Nachdem sich gestern alles um die Berufe gedreht hat, standen bei [Ferdy Fox](/wiki/spiele/wow-forever/ferdy-fox/) diesmal eher Quests und Level im Vordergrund:

- **Level:** von 44 auf 46, mit 25 erledigten Quests
- **Erste Hilfe:** die [gestern noch fehlende Quest](/logbuch/2026-12-06/#wow-fleißarbeit-an-den-berufen) ist geschafft, statt 225/225 steht dort jetzt 225/300
- **Kräuterkunde:** von 265/300 auf 275/300
- **Ausrüstung:** ein neuer Stab, der "Geisterjägerstab des Adlers"
- **Ruf:** bei den Gnomeregangnomen jetzt "Wohlwollend", bei Gadgetzan, Everlook und Powderfuse "Freundlich"

Liegen geblieben sind dagegen Alchemie (153/225) und Kochkunst (75/150). Die sind dann ein anderes Mal dran.
