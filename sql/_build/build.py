#!/usr/bin/env python3
"""Збирає уроки курсу SQL: _build/src/<id>.html -> lessons/<id>.html.
Перший рядок джерела - JSON-мета в коментарі: {"code","title","week","steps"?,"quiz":[...]}.
<sql>…</sql> - блок коду з підсвіткою ключових слів.
Задача: <div class="sql-box" data-task="a" [data-check="ordered"]> …
  <template class="sql-start">початковий текст</template>
  <template class="sql-sol">еталонне рішення</template>
  <template class="sql-hint">підказка (HTML)</template></div>
"""
import sys, re, json, html, pathlib

S = pathlib.Path(__file__).parent
OUT = S.parent / "lessons"
VER = "16"
KW = ("SELECT|FROM|WHERE|AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|ORDER|BY|ASC|DESC|LIMIT|OFFSET|AS|DISTINCT|GROUP|HAVING|"
      "JOIN|LEFT|INNER|ON|WITH|CASE|WHEN|THEN|ELSE|END|COUNT|SUM|AVG|MIN|MAX|ROUND|OVER|PARTITION|UNION|ALL|EXISTS")
KW_RE = re.compile(r"\b(" + KW + r")\b")

def hl(code):
    code = code.strip("\n")
    out = []
    for line in code.split("\n"):
        m = line.find("--")
        body, cm = (line[:m], line[m:]) if m >= 0 else (line, "")
        parts = re.split(r"('[^']*')", body)
        seg = []
        for p in parts:
            if p.startswith("'") and p.endswith("'") and len(p) >= 2:
                seg.append(f'<span class="st">{html.escape(p)}</span>')
            else:
                seg.append(KW_RE.sub(r'<span class="kw">\1</span>', html.escape(p, quote=False)))
        out.append("".join(seg) + (f'<span class="cm">{html.escape(cm)}</span>' if cm else ""))
    return '<pre class="sql-code">' + "\n".join(out) + "</pre>"

def anat(src):
    """Анатомія запиту: кожен рядок «код || пояснення» → рядок коду з підписом праворуч."""
    rows = []
    for line in src.strip("\n").split("\n"):
        code, _, note = line.partition("||")
        code_html = hl(code.rstrip()).replace('<pre class="sql-code">', "").replace("</pre>", "") or "&nbsp;"
        rows.append(f'<div class="anat-r"><code class="anat-c">{code_html}</code><span class="anat-n">{note.strip()}</span></div>')
    return '<div class="anat">' + "".join(rows) + "</div>"

def build(lid):
    src = (S / "src" / f"{lid}.html").read_text()
    meta = json.loads(re.match(r"<!--(.*?)-->", src, re.S).group(1))
    body = src[src.index("-->") + 3:]
    body = re.sub(r"<sql>(.*?)</sql>", lambda m: hl(m.group(1)), body, flags=re.S)
    body = re.sub(r"<anat>(.*?)</anat>", lambda m: anat(m.group(1)), body, flags=re.S)
    # заголовок екрана про функцію: якщо в eyebrow тільки SQL (без кирилиці) - функція велика, пояснення менше
    def fn_head(m):
        eb = m.group(2)
        if re.search(r"[А-Яа-яІіЇїЄєҐґ]", re.sub(r"<[^>]+>", "", eb)): return m.group(0)
        return m.group(1).replace('class="head-row"', 'class="head-row fn-head"') + f'<span class="eyebrow fn">{eb}</span>'
    body = re.sub(r'(<div class="head-row">\s*<div>)<span class="eyebrow">(.*?)</span>', fn_head, body, flags=re.S)
    quiz = json.dumps(meta.get("quiz", []), ensure_ascii=False)
    steps = meta.get("steps", "Розбираємось|Практикуємось|Перевіряємо")
    page = f"""<!doctype html>
<html lang="uk">
<head>
<meta charset="utf-8">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/assets/brand/favicon.svg">
<link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Урок {meta['code']} · {html.escape(meta['title'])} · SQL з нуля</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Unbounded:wght@500;600&family=JetBrains+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="/pm/assets/style.css?v=25">
<link rel="stylesheet" href="/pm/assets/v2.css?v=24">
<link rel="stylesheet" href="/assets/lab/lab.css?v={VER}">
<link rel="stylesheet" href="/assets/sz/sz.css?v=11">
<script src="/assets/sz/config.js?v=3"></script>
<script src="/assets/sz/boot.js?v=4"></script>
<script src="/assets/sz/resume.js?v=4"></script>
<script src="/assets/sz/tables.js?v=3" defer></script>
</head>
<body class="v2" data-root="../" data-lesson="{lid}">
<header class="ls-top"><div class="in">
  <div class="ls-bar">
    <div class="l"><a class="ls-close" href="../program.html#week-{meta['week']}" aria-label="До програми"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></a>
    <span class="ls-title">SQL, урок {meta['code']}: <b>{html.escape(meta['title'])}</b></span></div>
    <span class="ls-count" id="ls-count"></span>
  </div>
  <div class="ls-steps" id="ls-steps"></div>
</div></header>
<main class="ls-main">
<article class="lesson-body" data-steps="{steps}">
{body.strip()}
</article>
</main>
<nav class="ls-foot" id="ls-foot" aria-label="Навігація уроком"></nav>
<script src="../assets/course.js?v={VER}"></script>
<script src="/assets/lab/lab.js?v={VER}"></script>
<script>LAB.initLesson({{ quiz: {quiz} }});</script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js"></script>
<script src="/assets/sz/app.js?v=15"></script>
</body>
</html>
"""
    OUT.mkdir(exist_ok=True)
    (OUT / f"{lid}.html").write_text(page)
    print(lid, "screens:", page.count('class="screen"'), "tasks:", page.count('class="sql-box"'))

if __name__ == "__main__":
    ids = sys.argv[1:] or sorted(p.stem for p in (S / "src").glob("*.html"))
    for lid in ids:
        build(lid)
