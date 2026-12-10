#!/usr/bin/env python3
"""Holt Notizen vom Telegram-Bot und hängt sie als Stichpunkte an die Logbuch-Einträge.

Jede Textnachricht wird ein Stichpunkt im Eintrag ihres Tages (deutsche Zeit, bis
3 Uhr nachts zählt noch zum Vortag). Fotos landen im Page Bundle und als Bild-
Stichpunkt, die Bildunterschrift wird zum Alt-Text und zum Dateinamen
(kinderuni_flyer.jpg), ohne Unterschrift heißt das Bild telegram_HHMMSS.jpg. Ein
"todo:" (Groß-/Kleinschreibung egal) wird mit allem dahinter zum Kommentar
<!-- TODO: text -->: am Nachrichtenanfang statt eines Stichpunkts, mittendrin
("Reifen in der Werkstatt. Todo: Ergebnis") hinter dem Stichpunkt. Fehlt der Eintrag, legt
./create ihn als Entwurf (draft: true) an. Ist der Eintrag schon committet, landen
die Notizen stattdessen in .telegram-nachtraege/JJJJ-MM-TT/ (gitignored, nicht
veröffentlicht), damit keine rohen Stichpunkte unter einem fertigen Beitrag online
gehen. Übernommene Nachrichten bekommen in Telegram ein 👍.

Achtung: Telegram hält Nachrichten nur 24 Stunden vor, so oft sollte das Skript laufen.

Konfiguration über .env bzw. Umgebungsvariablen:
  TELEGRAM_BOT_TOKEN  Token vom @BotFather
  TELEGRAM_CHAT_ID    eigene Chat-ID; fehlt sie, zeigt das Skript die IDs der
                      wartenden Nachrichten an, ohne sie zu übernehmen
"""

import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
TZ = ZoneInfo("Europe/Berlin")
DAY_STARTS_AT = 3  # Nachrichten vor 3 Uhr gehören noch zum Vortag
NACHTRAEGE = ROOT / ".telegram-nachtraege"
TODO = re.compile(r"\bto-?do\s*:\s*(.*)", re.IGNORECASE | re.DOTALL)  # todo:, ToDo:, TODO: …


def load_env():
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                key, value = line.split("=", 1)
                os.environ[key.strip()] = value.strip().strip("\"'")


def api(method, **params):
    url = f"https://api.telegram.org/bot{os.environ['TELEGRAM_BOT_TOKEN']}/{method}"
    data = json.dumps(params).encode()
    req = urllib.request.Request(url, data=data, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as res:
        body = json.loads(res.read())
    if not body.get("ok"):
        raise RuntimeError(f"Telegram {method}: {body}")
    return body["result"]


def download(file_id, target):
    path = api("getFile", file_id=file_id)["file_path"]
    url = f"https://api.telegram.org/file/bot{os.environ['TELEGRAM_BOT_TOKEN']}/{urllib.parse.quote(path)}"
    with urllib.request.urlopen(url, timeout=60) as res:
        target.write_bytes(res.read())


def committed(path):
    return subprocess.run(["git", "ls-files", "--error-unmatch", str(path)], cwd=ROOT,
                          capture_output=True).returncode == 0


def entry_for(day):
    """Datei, in die die Notizen des Tages kommen (Bilder landen daneben)."""
    name = day.isoformat()
    index = ROOT / "content" / "logbuch" / f"{day:%Y}" / f"{day:%m}" / name / "index.md"
    if not index.exists():
        subprocess.run([str(ROOT / "create"), "logbuch", name], cwd=ROOT, check=True,
                       stdout=subprocess.DEVNULL)
        # Rohe Stichpunkte sollen nie aus Versehen online gehen
        index.write_text(index.read_text().replace("draft: false", "draft: true", 1))
    elif committed(index):
        index = NACHTRAEGE / name / "notizen.md"
        index.parent.mkdir(parents=True, exist_ok=True)
    return index


def file_stem(caption, when):
    """Dateiname nach Bildunterschrift wie die übrigen Bilder (weihnachtsmarkt_2.jpg)."""
    text = caption.lower()
    for a, b in (("ä", "ae"), ("ö", "oe"), ("ü", "ue"), ("ß", "ss")):
        text = text.replace(a, b)
    words = "".join(c if c.isascii() and c.isalnum() else " " for c in text).split()
    return "_".join(words[:4])[:40].strip("_") or f"telegram_{when:%H%M%S}"


def bullet(text):
    lines = text.strip().splitlines() or [""]
    return "- " + "\n  ".join(line.rstrip() for line in lines)


def note_for(msg, bundle, when):
    """Stichpunkt für eine Nachricht, Bilder werden dabei ins Bundle geladen."""
    caption = (msg.get("caption") or "").replace("]", ")").replace("[", "(")
    file_id, ext = None, "jpg"
    if msg.get("photo"):
        file_id = msg["photo"][-1]["file_id"]  # größte Auflösung
    elif msg.get("document", {}).get("mime_type", "").startswith("image/"):
        file_id = msg["document"]["file_id"]
        ext = Path(msg["document"].get("file_name", "bild.jpg")).suffix.lstrip(".").lower()
        # Nur Bildendungen: das Bundle wird mit veröffentlicht, eine .php o. ä. dürfte da nie landen
        if ext not in ("jpg", "jpeg", "png", "gif", "webp", "heic"):
            ext = "jpg"

    if file_id:
        stem = file_stem(caption, when)
        target, n = bundle / f"{stem}.{ext}", 1
        while target.exists():
            n += 1
            target = bundle / f"{stem}_{n}.{ext}"
        download(file_id, target)
        return bullet(f"![{caption}]({target.name})")
    if msg.get("text"):
        todo = TODO.search(msg["text"])
        if todo:
            # "-->" würde den Kommentar vorzeitig beenden
            comment = f"<!-- TODO: {todo.group(1).strip().replace('-->', '->')} -->"
            before = msg["text"][: todo.start()].strip()
            return bullet(f"{before} {comment}") if before else comment
        return bullet(msg["text"])
    kind = next((k for k in ("voice", "video", "audio", "sticker", "location") if k in msg), "unbekannt")
    return bullet(f"(Telegram-Nachricht vom Typ {kind}, nicht übernommen) {caption}".strip())


def append(index, notes):
    text = index.read_text().rstrip() if index.exists() else ""
    if "Stichpunkte:" not in text:
        text = (text + "\n\nStichpunkte:").lstrip()
    if text.endswith("Stichpunkte:"):
        text += "\n"
    index.write_text(text + "\n" + "\n".join(notes) + "\n")


def main():
    load_env()
    if not os.environ.get("TELEGRAM_BOT_TOKEN"):
        sys.exit("TELEGRAM_BOT_TOKEN fehlt in .env")
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()

    updates = api("getUpdates", timeout=0, allowed_updates=["message"])
    if not updates:
        print("Keine neuen Telegram-Notizen")
        return

    if not chat_id:
        seen = {(u["message"]["chat"]["id"], u["message"]["chat"].get("first_name", ""))
                for u in updates if "message" in u}
        for cid, name in seen:
            print(f"Chat-ID {cid} ({name})")
        sys.exit("TELEGRAM_CHAT_ID fehlt in .env - eine der IDs oben eintragen")

    notes = {}  # index.md -> [Stichpunkte]
    imported = []
    for update in updates:
        msg = update.get("message")
        if not msg:
            continue
        if str(msg["chat"]["id"]) != chat_id:
            # Fremde Absender ignorieren, aber melden (falsche TELEGRAM_CHAT_ID fällt so auf)
            print(f"⚠ Nachricht von Chat-ID {msg['chat']['id']} ignoriert (erwartet: {chat_id})")
            continue
        when = datetime.fromtimestamp(msg["date"], TZ)
        index = entry_for((when - timedelta(hours=DAY_STARTS_AT)).date())
        notes.setdefault(index, []).append(note_for(msg, index.parent, when))
        imported.append(msg["message_id"])

    for index, items in notes.items():
        append(index, items)
        print(f"→ {len(items)} Notiz(en) in {index.relative_to(ROOT)}")

    # Erst nach dem Schreiben bestätigen, sonst gingen Nachrichten bei einem Fehler verloren
    api("getUpdates", offset=updates[-1]["update_id"] + 1, timeout=0, limit=1)
    for message_id in imported:
        try:
            api("setMessageReaction", chat_id=chat_id, message_id=message_id,
                reaction=[{"type": "emoji", "emoji": "👍"}])
        except Exception:
            pass  # nur Kosmetik


if __name__ == "__main__":
    main()
