---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
description: ""
date: {{ .Date }}
draft: true
# Bewertung 1–5 (halbe erlaubt) oder Text, z. B. noch offen
bewertung:
# Steckbrief – leere Felder werden nicht angezeigt
serie:
  originaltitel: ""    # nur angezeigt, wenn er vom Titel abweicht
  jahr:                # Start der Serie
  staffeln:
  folgen:              # insgesamt
  folgen_je_staffel: []    # für den Fortschritt bei ganzen Staffeln
  laufzeit:            # Minuten pro Folge
  fsk:
  genres: []
  idee: []
  darsteller: []
  sender: []
  land: []
  tmdb:                # TMDB-ID aus der URL
  imdb: ""             # z. B. tt0133093
# Was wir wann gesehen haben – wird nach Datum sortiert
gesehen:
#  - datum: {{ now.Format "2006-01-02" }}    # nur wenn am Stück gesehen, sonst bei den Folgen
#    staffel: 1
#    bewertung: 4      # Wertung der Staffel (optional)
#    wo: "Auf dem Sofa"
#    notiz: ""
#    folgen:           # weglassen = ganze Staffel, Kurzform: folgen: [1, 2]
#      - nr: 1         # alles außer nr ist optional
#        titel: ""
#        bewertung: 4.5
#        datum: {{ now.Format "2006-01-02" }}
#        notiz: ""
---
