---
title: "16.12.2026"
date: 2026-12-16T21:00:00+01:00
tags: ["smarthome", "gaming"]
draft: false
---

Heute gab es rote Schnüre, einen Schreibtisch, der jetzt mit Home Assistant redet, Pide zum Abendessen und zum Ausklang noch ein bisschen WoW.

## Türchen Nummer sechzehn: Rote Schnüre und noch ein Wachposten

Nach den [Lutschern und der Pyramide von gestern](/logbuch/2026-12-15/#türchen-nummer-fünfzehn-die-pyramide-bekommt-einen-hut) lagen heute im Hitschies-Kalender wieder "Schnüre" - diesmal in Rot. Die hatte ich ja schon [am siebten Türchen](/logbuch/2026-12-07/#türchen-nummer-sieben-schnüre-und-ein-computer).

Im Stargate-Kalender steckte nach dem [Wachposten vom Sonntag](/logbuch/2026-12-13/#türchen-nummer-dreizehn-spinnenbeine-und-wachposten) heute gleich noch einer. Diesmal steht ein Jaffa mit Stabwaffe vor einer Mauer aus Sandstein Wache.

![Der Wachposten aus dem sechzehnten Stargate-Türchen](stargate_wachposten.jpg#center&height=600)

## Smarthome: Der Schreibtisch redet mit Home Assistant

Mein Schreibtisch spricht jetzt mit Home Assistant - oder ist es andersherum? :) Möglich macht das das Projekt [LoctekMotion_IoT](https://github.com/iMicknl/LoctekMotion_IoT), das die Steuerung von höhenverstellbaren Schreibtischen mit Loctek-Motoren per ESPHome ins Smarthome holt.

Anpassen musste ich nur die Pins und das Board, weil ich einen ESP32-C3 Mini verwendet habe. Abgesehen davon hat alles auf Anhieb geklappt:

```yaml
substitutions:
  tx_pin: GPIO3 # TXD 2
  rx_pin: GPIO1 # RXD 2
  screen_pin: GPIO0

esp32:
  variant: ESP32C3
  board: esp32-c3-devkitm-1
  framework:
    type: esp-idf
```

{{< galerie >}}
![Der ESP32-C3 Mini am Adapter für das Kabel zum Schreibtisch](schreibtisch_esp32.jpg)
![Die Schreibtisch-Steuerung in Home Assistant](schreibtisch_homeassistant.png)
{{< /galerie >}}

## Pide mit Volker

Zum Abendessen war [Volker](/logbuch/2026-11-11/#brettspiele-mit-volker) da und hat Pide mitgebracht. Die war richtig lecker - die müssen wir wohl öfter holen :)

## WoW: Selenya auf Level 28

Nachdem die Kinder im Bett waren, habe ich noch ein wenig WoW gespielt - natürlich wieder mit meiner Druidin [Selenya Fox](/wiki/spiele/wow-forever/selenya-fox/), die mir ja [gerade am meisten Spaß macht](/logbuch/2026-12-15/#wow-die-druidin-macht-gerade-mehr-spaß).

Seit gestern ist sie von Level 26 auf 28 gestiegen und hat jetzt 320 erledigte Quests auf dem Konto. Auch bei den Berufen ging es voran: Kürschnerei steht bei 179/225, Lederverarbeitung bei 117/150, und Erste Hilfe ist mit 147/150 fast am Ende dieser Stufe angekommen. Bei Stormwind ist sie inzwischen "Wohlwollend".

In der Ausrüstung hat sich auch einiges getan: Neu dabei sind die Brustrüstung "Knochenbeschlagenes Leder", der Waldleder-Gürtel, die Nachbildung einer Mondsichelhalskette und mit dem Präriering des Tigers endlich auch ein zweiter Ring.
