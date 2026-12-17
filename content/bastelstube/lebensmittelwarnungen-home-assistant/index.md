---
title: "Lebensmittelrückrufe direkt aufs Handy, mit Home Assistant"
date: 2026-12-17T01:35:00+01:00
tags: ["smarthome", "homelab", "ki"]
draft: false
---

Von Rückrufen erfahre ich gern, bevor das Produkt auf dem Teller liegt. [lebensmittelwarnung.de](https://www.lebensmittelwarnung.de/) bietet dafür einen RSS-Feed. Deshalb zeigt mein Home Assistant jetzt die Warnungen für das Saarland an und schickt neue direkt aufs Handy. Gebaut habe ich das mit Hilfe von Claude.

## Der Feed

Die Feed-Adresse lässt sich nach Bundesland und Art filtern, hier für Lebensmittel im Saarland:

```text
https://www.lebensmittelwarnung.de/___LMW-Redaktion/RSSNewsfeed/Functions/RssFeeds/rssnewsfeed_Alle_DE.xml?nn=314268&state=saarland&type=lebensmittel
```

Abgerufen wird er mit der eingebauten [Feedreader-Integration](https://www.home-assistant.io/integrations/feedreader/), einmal pro Stunde. Für jeden neuen Eintrag löst sie das Ereignis `feedreader` aus.

## Ein Sensor, der sich alles merkt

Die Entität von Feedreader zeigt nur den neuesten Eintrag. Für eine Liste braucht es einen Template-Sensor mit Trigger. Er sammelt bis zu 20 Meldungen mit Titel, Link, Datum, Bild, Grund, Mindesthaltbarkeit und Los.

```yaml {title="configuration.yaml"}
template:
- triggers:
  - trigger: event
    event_type: feedreader
    event_data:
      feed_url: "<Feed-Adresse>"
  sensor:
  - name: Lebensmittelwarnungen Saarland
    unique_id: lebensmittelwarnungen_saarland
    icon: mdi:food-off
    state: "{{ trigger.event.data.title | truncate(250) }}"
    attributes:
      items: |-
        {% set e = trigger.event.data %}
        {% set d = e.description or '' %}
        {% set p = strptime(e.published, '%a, %d %b %Y %H:%M:%S %z', none) %}
        {% macro f(l) %}{% set m = '<b>' ~ l ~ ':</b>' %}{{ (d.split(m)[1].split('<br')[0] | striptags | trim)[:160] if m in d else '' }}{% endmacro %}
        {% set new = dict(title=e.title, link=e.link, date=p.isoformat() if p else '', image=d | regex_findall('src="(https://www.lebensmittelwarnung.de/[^"]+)"') | first | default(''), grund=f('Grund der Meldung'), mhd=f('Haltbarkeit') | replace('Mindesthaltbarkeitsdatum', 'MHD'), los=f('Chargennummer / Los-Kennzeichnung')) %}
        {% set old = this.attributes.get('items', []) | rejectattr('link', 'eq', new.link) | list %}
        {{ ((old + [new]) | sort(attribute='date', reverse=true))[:20] }}
```

## Die Karte fürs Dashboard

Die Karte besteht aus [button-card](https://github.com/custom-cards/button-card) und [vertical-stack-in-card](https://github.com/ofekashery/vertical-stack-in-card), beide gibt es über HACS. Sie zeigt die drei neuesten Warnungen mit Produktbild. Bis zu sieben weitere klappen über einen Schalter-Helfer auf (`input_boolean.lebensmittelwarnungen_mehr_anzeigen`). Jeder Eintrag ist eine eigene Karte, ein Tipp darauf öffnet die Meldung im Browser.

Hier steht ein Eintrag als Muster. Für weitere kopierst du ihn und änderst die Nummer an zwei Stellen (`[0]` und `N = 0`): 0 bis 2 sind immer sichtbar, 3 bis 9 kommen in den aufklappbaren Teil. Wer sich das Kopieren sparen will: Die komplette Karte mit allen zehn Einträgen gibt es als Anlage zum [Herunterladen](lebensmittelwarnungen_karte.yaml).

```yaml
type: custom:vertical-stack-in-card
cards:
# Kopfzeile
- type: custom:button-card
  entity: sensor.lebensmittelwarnungen_saarland
  show_icon: false
  show_name: false
  show_state: false
  tap_action:
    action: none
  styles:
    card:
    - padding: '0'
    - overflow: hidden
    grid:
    - grid-template-areas: '"body"'
    - grid-template-columns: minmax(0, 1fr)
    custom_fields:
      body:
      - width: 100%
      - min-width: '0'
  custom_fields:
    body: |-
      [[[
      const all = (entity && entity.attributes && entity.attributes.items) || [];
      const week = all.filter(i => Date.now() - new Date(i.date).getTime() < 7 * 86400000).length;
      return '<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;text-align:left"><div style="font-size:22px">🍽️</div><div style="flex:1;font-size:16px;font-weight:700;white-space:normal">Lebensmittelwarnungen</div><div style="background:' + (week ? 'var(--error-color)' : 'var(--success-color)') + ';color:#fff;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:700">' + week + ' in 7 Tagen</div></div>';
      ]]]

# Eintrag (Muster)
- type: custom:button-card
  entity: sensor.lebensmittelwarnungen_saarland
  show_icon: false
  show_name: false
  show_state: false
  tap_action:
    action: url
    url_path: '[[[ const i = ((entity.attributes.items) || [])[0]; return i ? i.link : "https://www.lebensmittelwarnung.de"; ]]]'
  styles:
    card:
    - padding: '0'
    - overflow: hidden
    grid:
    - grid-template-areas: '"body"'
    - grid-template-columns: minmax(0, 1fr)
    custom_fields:
      body:
      - width: 100%
      - min-width: '0'
  custom_fields:
    body: |-
      [[[ const N = 0;
      const i = ((entity && entity.attributes && entity.attributes.items) || [])[N];
      if (!i) return '';
      const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
      const img = String(i.image || '').indexOf('https://www.lebensmittelwarnung.de/') === 0 ? esc(String(i.image).replace(/&amp;/g, '&')) : '';
      const neu = Date.now() - new Date(i.date).getTime() < 3 * 86400000;
      const day = new Date(i.date).toLocaleDateString('de-DE', {day:'2-digit', month:'2-digit'});
      return '<div style="display:flex;gap:12px;padding:10px 14px;border-top:1px solid var(--divider-color);text-align:left;white-space:normal">' +
        (img ? '<img src="' + img + '" loading="lazy" style="width:72px;height:72px;object-fit:contain;background:#fff;border-radius:10px;flex:none">' : '<div style="width:72px;font-size:32px;flex:none;text-align:center">⚠️</div>') +
        '<div style="min-width:0;flex:1"><div style="font-size:14px;font-weight:600;line-height:1.3">' + (neu ? '<span style="background:#dc2626;color:#fff;border-radius:6px;padding:1px 6px;font-size:10px;margin-right:6px">NEU</span>' : '') + esc(i.title) + '</div>' +
        '<div style="font-size:12px;color:var(--error-color);margin-top:2px">' + esc(i.grund) + '</div>' +
        '<div style="font-size:11px;color:var(--secondary-text-color);margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + day + (i.mhd ? ' · ' + esc(i.mhd) : '') + '</div></div></div>';
      ]]]

# Aufklappbarer Teil
- type: conditional
  conditions:
  - condition: state
    entity: input_boolean.lebensmittelwarnungen_mehr_anzeigen
    state: 'on'
  card:
    type: custom:vertical-stack-in-card
    cards: []  # hier die Einträge 3 bis 9

# Schalter
- type: custom:button-card
  entity: input_boolean.lebensmittelwarnungen_mehr_anzeigen
  show_icon: false
  show_state: false
  name: '[[[ return entity.state === "on" ? "Weniger anzeigen ▲" : "Weitere anzeigen ▼"; ]]]'
  tap_action:
    action: toggle
  styles:
    card:
    - padding: 10px
    name:
    - font-size: 13px
    - color: var(--primary-color)
```

## Die Nachricht aufs Handy

Sobald im Feed eine neue Warnung auftaucht, bekomme ich eine Nachricht aufs Handy. Sie trägt die Überschrift „⚠️ Lebensmittelwarnung“ und nennt das Produkt. Ein Tipp darauf öffnet die Meldung auf lebensmittelwarnung.de. Weil der Feed nur stündlich abgerufen wird, kann sie etwas verspätet ankommen.

Die Automation dazu:

```yaml
alias: "Notify: Lebensmittelwarnung"
triggers:
  - trigger: event
    event_type: feedreader
    event_data:
      feed_url: "<Feed-Adresse>"
actions:
  - action: notify.mobile_app_dein_handy
    data:
      title: "⚠️ Lebensmittelwarnung"
      message: "{{ trigger.event.data.title }}"
      data:
        clickAction: "{{ trigger.event.data.link }}"
        url: "{{ trigger.event.data.link }}"
mode: queued
max: 20
```
