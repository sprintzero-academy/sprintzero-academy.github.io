#!/usr/bin/env python3
"""Нове оформлення уроків (грудень 2026): правка зібраних уроків pm/lessons/*.html.
Ідемпотентно: повторний запуск нічого не ламає.
- темна тема, body.ln, підключення lesson.css;
- у шапці лише «Урок X.Y»;
- над заголовками нічого: службові рядки («Тиждень…», «Завдання · 30-40 хв», «… · фініш») переїжджають під заголовок, рубрики («Ключові поняття» тощо) прибираються;
- «Цікаво знати» (.fact) розкривається плюсом;
- «Андрій · CEO» -> «Андрій, CEO».
Запуск: python3 pm/_build/ln_post.py [файли]  (без аргументів - усі уроки)
"""
import re, sys, glob, pathlib
from bs4 import BeautifulSoup

PM = pathlib.Path(__file__).resolve().parent.parent
LESSON_CSS = "lesson.css?v=9"


def under_text(raw, soup, h, code, week):
    t = " ".join(raw.split())
    if re.match(r"^Тиждень \d+,.*Урок", t):
        chips = []
        sh = h.find_parent(class_="start-hero")
        ch = sh.select_one(".chips") if sh else None
        if ch:
            for c in ch.select(".chip"):
                x = c.get_text(" ", strip=True).replace("≈ ", "близько ").replace("≈", "близько ")
                chips.append(x.lower() if chips else x)
            ch.decompose()
        line = f"Тиждень {week}, урок {code}"
        if chips:
            line += ". " + ", ".join(chips)
        return line
    m = re.match(r"^Завдання\s*·\s*(.+)$", t)
    if m:
        rest = m.group(1)
        return ("Завдання на " + rest) if re.match(r"^[\d≈]", rest) else ("Завдання, " + rest)
    m = re.match(r"^(Урок [\d.]+|Тиждень \d+)\s*·\s*фініш$", t)
    if m:
        return m.group(1) + " пройдено"
    return None


def process(path):
    html = open(path, encoding="utf-8").read()
    soup = BeautifulSoup(html, "html.parser")
    body = soup.body
    lid = body.get("data-lesson", "")
    if not lid:
        return False
    week = int(lid.split("-")[0])
    code = f"{week}.{int(lid.split('-')[1])}"
    soup.html["data-theme"] = "dark"
    cls = body.get("class", [])
    done = "ln" in cls
    if not done:
        body["class"] = cls + ["ln"]
    # стилі
    if not soup.find("link", href=re.compile(r"lesson\.css")):
        v2 = soup.find("link", href=re.compile(r"v2\.css"))
        link = soup.new_tag("link", rel="stylesheet", href="../assets/" + LESSON_CSS)
        v2.insert_after(link)
    if not soup.find("meta", attrs={"name": "theme-color"}):
        soup.head.append(soup.new_tag("meta", attrs={"name": "theme-color", "content": "#0E0D0B"}))
    # шапка
    t = soup.select_one(".ls-title")
    if t:
        t.clear(); t.append(f"Урок {code}")
    # над заголовками нічого
    for h in soup.select("section.screen h1, section.screen h2"):
        p = h.find_previous_sibling()
        if not (p and p.get("class") and set(p["class"]) & {"label", "eyebrow"}):
            continue
        txt = under_text(p.get_text(), soup, h, code, week)
        p.extract()
        if txt:
            u = soup.new_tag("p", attrs={"class": "under"})
            u.string = txt
            h.insert_after(u)
    # «Цікаво знати» розкривається
    for f in soup.select(".fact"):
        lab = f.find(class_="label")
        title = lab.get_text(" ", strip=True) if lab else "Цікаво знати"
        if lab:
            lab.decompose()
        d = soup.new_tag("details", attrs={"class": "more fact-more"})
        s = soup.new_tag("summary"); s.string = title
        inner = soup.new_tag("div")
        for k in list(f.contents):
            inner.append(k.extract())
        d.append(s); d.append(inner)
        f.replace_with(d)
    # «Головна думка» над текстом -> «Головне:» на початку речення
    for b in soup.select(".summary, .main-idea"):
        lab = b.find(class_="label", recursive=False)
        if not lab or lab.get_text(strip=True) not in ("Головна думка", "Головне"):
            continue
        p = lab.find_next_sibling("p")
        lab.decompose()
        if p and not p.get_text(strip=True).startswith("Головне"):
            bb = soup.new_tag("b"); bb.string = "Головне:"
            p.insert(0, " "); p.insert(0, bb)
    # роки на стрічці епох: без крапки-розділювача
    for y in soup.select(".timeline .yr"):
        y.string = y.get_text().replace(" · ", ", ")
    # усе однією колонкою; праворуч лише схеми і малюнки
    FIG = {"venn", "cycle", "figure", "rings"}
    isfig = lambda e: getattr(e, "name", None) and (e.name in ("figure", "img") or bool(set(e.get("class") or []) & FIG))
    for sp in soup.select(".split"):
        if "with-fig" in sp.get("class", []):
            continue
        txt, figs = [], []
        for col in sp.find_all(recursive=False):
            items = col.find_all(recursive=False) if col.name == "div" and not isfig(col) else [col]
            prev_fig = False
            for e in items:
                if isfig(e) or (prev_fig and e.name == "p" and "muted" in (e.get("class") or [])):
                    figs.append(e); prev_fig = True
                else:
                    txt.append(e); prev_fig = False
        if not figs:
            sp["class"] = ["flow"]
            if sp.get("style"): del sp["style"]
            for col in sp.find_all(recursive=False):
                if col.name == "div" and not col.get("class"):
                    col.unwrap()
            continue
        new = soup.new_tag("div", attrs={"class": "split with-fig"})
        a = soup.new_tag("div", attrs={"class": "txt"}); b = soup.new_tag("div", attrs={"class": "fig"})
        for e in txt: a.append(e.extract())
        for e in figs: b.append(e.extract())
        new.append(a); new.append(b)
        sp.replace_with(new)
    # список «У сцені» біля чатів не потрібен (рішення 19.12.2026)
    for c in soup.select(".cast"):
        prev = c.find_previous_sibling()
        if prev is not None and prev.get_text(strip=True) == "У сцені":
            prev.decompose()
        nxt = c.find_next_sibling()
        if nxt is not None and nxt.name == "a" and "product.html" in (nxt.get("href") or ""):
            nxt.decompose()
        c.decompose()
    # фініш: чек-лист «Перевір себе» не потрібен, самоперевірка вже була в тесті
    last = soup.select("section.screen")
    if last:
        for cl in last[-1].select(".checklist"):
            prev = cl.find_previous_sibling()
            if prev is not None and "Перевір себе" in prev.get_text():
                prev.decompose()
            cl.decompose()
    # фініш: «Що почитати» внизу, над відгуком (відгук app.js додає в кінець блоку з #done-btn)
    rd = soup.select_one("section.screen:last-of-type .reading")
    if rd is not None:
        box = rd.parent
        grp = [rd]
        e = rd.find_previous_sibling()
        while e is not None and not (e.get("class") and "label" in e["class"]):
            if e.name != "p":
                break
            grp.insert(0, e); e = e.find_previous_sibling()
        if e is not None and e.get("class") and "label" in e["class"] and "почитати" in e.get_text():
            grp.insert(0, e)
        for x in grp:
            box.append(x.extract())
    # «Андрій · CEO» -> «Андрій, CEO»
    for w in soup.select(".who"):
        if "·" in w.get_text():
            w.string = w.get_text().replace(" · ", ", ").replace("·", ",")
    open(path, "w", encoding="utf-8").write(str(soup))
    return True


if __name__ == "__main__":
    files = sys.argv[1:] or sorted(glob.glob(str(PM / "lessons" / "*.html")))
    n = sum(process(f) for f in files)
    print("ok", n)
