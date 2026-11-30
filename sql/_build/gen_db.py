#!/usr/bin/env python3
"""Генерує навчальну базу «Слота» для курсу SQL: sql/data/slot.db.
Детермінована (seed), узгоджена з фактами курсу «Продакт з нуля»:
активних салонів 400 = 180 приватних майстрів + 170 малих салонів + 50 великих;
тарифи Майстер 390, Салон 790, Салон Плюс 990, Мережа 1990;
нагадування у Viber знижують неявки малих салонів з ~11% до ~6,5%.
Знімок даних — на 31.10.2026. Записи (bookings) — за 2026 рік (січень–жовтень).
"""
import sqlite3, random, datetime as dt, pathlib

R = random.Random(2026)
OUT = pathlib.Path(__file__).resolve().parents[1] / "data" / "slot.db"
SNAP = dt.date(2026, 10, 31)
START = dt.date(2025, 5, 1)          # «Слот» на ринку ~1,5 року
BK_FROM = dt.date(2026, 1, 1)

CITIES = [("Київ", 34), ("Львів", 13), ("Харків", 9), ("Одеса", 9), ("Дніпро", 9), ("Вінниця", 6),
          ("Черкаси", 5), ("Полтава", 5), ("Івано-Франківськ", 5), ("Житомир", 5)]
def city(): return R.choices([c for c, _ in CITIES], [w for _, w in CITIES])[0]

SEG = {  # всього за історію, активних на знімок
    "master": dict(total=300, active=180, plan=[("Майстер", 390, 1)], staff=(1, 1), visits=(3, 6)),
    "small": dict(total=215, active=170, plan=[("Салон", 790, 3), ("Салон Плюс", 990, 1)], staff=(2, 5), visits=(7, 13)),
    "large": dict(total=54, active=50, plan=[("Мережа", 1990, 1)], staff=(6, 12), visits=(15, 24)),
}
SOURCES = [("ads", 35), ("referral", 25), ("sales", 22), ("organic", 18)]
MASTER_NAMES = ["Олена", "Ірина", "Марія", "Анна", "Катерина", "Юлія", "Наталія", "Оксана", "Тетяна", "Вікторія",
                "Софія", "Дарина", "Аліна", "Христина", "Ольга", "Андрій", "Максим", "Дмитро", "Олександр", "Сергій",
                "Іван", "Богдан", "Тарас", "Артем", "Назар", "Роман", "Віталій", "Євген", "Павло", "Денис"]
SURN = ["Коваленко", "Бондаренко", "Ткаченко", "Шевченко", "Кравченко", "Мельник", "Бойко", "Олійник", "Лисенко",
        "Савченко", "Руденко", "Мороз", "Поліщук", "Марченко", "Гончар", "Кушнір", "Левченко", "Петренко", "Ковальчук", "Романюк"]
CLIENT_F = ["Олена", "Ірина", "Марія", "Анна", "Катерина", "Юлія", "Наталія", "Оксана", "Тетяна", "Вікторія",
            "Софія", "Дарина", "Аліна", "Христина", "Ольга", "Людмила", "Світлана", "Яна", "Валерія", "Поліна"]
CLIENT_M = ["Андрій", "Максим", "Дмитро", "Олександр", "Сергій", "Іван", "Богдан", "Тарас", "Артем", "Назар",
            "Роман", "Віталій", "Євген", "Павло", "Денис", "Ігор", "Олег", "Микола", "Юрій", "Владислав"]
SALON_A = ["Barber", "Beauty", "Studio", "Lab", "Room", "Point", "Space", "Loft", "Hair", "Nails"]
SALON_B = ["Bro", "Time", "Line", "Mood", "Club", "House", "Art", "Look", "Style", "Craft", "Wave", "Garage"]
UA_SALON = ["Студія", "Салон", "Майстерня", "Простір", "Ательє краси"]
UA_NAME = ["Олени", "Ірини", "Марії", "Анни", "Катерини", "Юлії", "Наталії", "Оксани", "Софії", "Дарини"]

SERVICES = [  # name, category, price
    ("Чоловіча стрижка", "hair", 450), ("Стрижка бороди", "hair", 300), ("Стрижка + борода", "hair", 650),
    ("Жіноча стрижка", "hair", 700), ("Фарбування", "hair", 1800), ("Укладка", "hair", 500),
    ("Манікюр з покриттям", "nails", 650), ("Педикюр", "nails", 850), ("Зняття покриття", "nails", 200),
    ("Чистка обличчя", "face", 1200), ("Брови: корекція і фарбування", "face", 450), ("Масаж обличчя", "face", 800),
]
SPEC_SERV = {"барбер": [0, 1, 2], "перукар": [3, 4, 5], "манікюр": [6, 7, 8], "косметолог": [9, 10, 11]}

def d2s(d): return d.isoformat()
def rand_date(a, b): return a + dt.timedelta(days=R.randrange((b - a).days + 1))
def months_between(a, b): return (b.year - a.year) * 12 + b.month - a.month

def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    if OUT.exists(): OUT.unlink()
    db = sqlite3.connect(OUT)
    db.executescript("""
    CREATE TABLE salons (
      salon_id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL,
      segment TEXT NOT NULL,          -- master | small | large
      plan TEXT NOT NULL, monthly_price INTEGER NOT NULL,
      source TEXT NOT NULL,           -- ads | referral | sales | organic
      signup_date TEXT NOT NULL, churn_date TEXT);   -- NULL = салон досі з нами
    CREATE TABLE masters (
      master_id INTEGER PRIMARY KEY, salon_id INTEGER NOT NULL REFERENCES salons(salon_id),
      name TEXT NOT NULL, specialty TEXT NOT NULL, hired_date TEXT NOT NULL);
    CREATE TABLE services (
      service_id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, base_price INTEGER NOT NULL);
    CREATE TABLE clients (
      client_id INTEGER PRIMARY KEY, name TEXT NOT NULL, gender TEXT NOT NULL, city TEXT NOT NULL,
      birth_year INTEGER, first_seen TEXT NOT NULL);
    CREATE TABLE bookings (
      booking_id INTEGER PRIMARY KEY, salon_id INTEGER NOT NULL REFERENCES salons(salon_id),
      master_id INTEGER NOT NULL REFERENCES masters(master_id), client_id INTEGER NOT NULL REFERENCES clients(client_id),
      service_id INTEGER NOT NULL REFERENCES services(service_id), price INTEGER NOT NULL,
      visit_date TEXT NOT NULL,
      status TEXT NOT NULL,           -- visited | no_show | cancelled
      channel TEXT NOT NULL,          -- widget | instagram | phone | app
      reminder TEXT NOT NULL);        -- none | sms | viber
    CREATE TABLE payments (
      payment_id INTEGER PRIMARY KEY, salon_id INTEGER NOT NULL REFERENCES salons(salon_id),
      paid_date TEXT NOT NULL, amount INTEGER NOT NULL, plan TEXT NOT NULL);
    """)
    for i, (n, c, p) in enumerate(SERVICES, 1):
        db.execute("INSERT INTO services VALUES (?,?,?,?)", (i, n, c, p))

    salons = []
    sid = 0
    used_names = set()
    for seg, cfg in SEG.items():
        churned = cfg["total"] - cfg["active"]
        flags = [True] * churned + [False] * cfg["active"]
        R.shuffle(flags)
        for ch in flags:
            sid += 1
            while True:
                if seg == "master":
                    nm = f"{R.choice(SALON_A)} {R.choice(MASTER_NAMES)}" if R.random() < .5 else f"Майстер {R.choice(MASTER_NAMES)} {R.choice(SURN)[0]}."
                elif seg == "small":
                    nm = f"{R.choice(SALON_A)} {R.choice(SALON_B)}" if R.random() < .6 else f"{R.choice(UA_SALON)} {R.choice(UA_NAME)}"
                else:
                    nm = f"{R.choice(SALON_A)}{R.choice(SALON_B)} Network" if R.random() < .5 else f"Мережа {R.choice(SALON_B)}"
                if nm in used_names and R.random() < .5:
                    nm = f"{nm} {R.choice(['на Подолі', 'Центр', 'City', 'Lviv', 'Pro', 'Plus', '2', 'Lux'])}"
                if nm not in used_names: used_names.add(nm); break
            # зростання: пізніші місяці мають більше реєстрацій
            span = (SNAP - START).days
            day = int(span * (R.random() ** 0.75))
            signup = START + dt.timedelta(days=day)
            churn = None
            if ch:
                life = {"master": R.choice([1, 1, 2, 2, 2, 3, 4, 6]), "small": R.choice([2, 3, 4, 5, 7, 9]), "large": R.choice([4, 6, 9])}[seg]
                churn = signup + dt.timedelta(days=30 * life + R.randrange(0, 20))
                if churn > SNAP:
                    signup = SNAP - dt.timedelta(days=30 * life + 25)
                    if signup < START: signup = START + dt.timedelta(days=R.randrange(20))
                    churn = signup + dt.timedelta(days=30 * life + R.randrange(0, 20))
            plan, price, _ = R.choices(cfg["plan"], [w for *_, w in cfg["plan"]])[0]
            src = R.choices([s for s, _ in SOURCES], [w for _, w in SOURCES])[0]
            if seg == "large" and R.random() < .6: src = "sales"
            salons.append(dict(id=sid, name=nm, city=city(), seg=seg, plan=plan, price=price, src=src, signup=signup, churn=churn))
    salons.sort(key=lambda s: s["signup"])
    remap = {s["id"]: i for i, s in enumerate(salons, 1)}
    for s in salons:
        s["id"] = remap[s["id"]]
        db.execute("INSERT INTO salons VALUES (?,?,?,?,?,?,?,?,?)", (s["id"], s["name"], s["city"], s["seg"], s["plan"], s["price"], s["src"], d2s(s["signup"]), d2s(s["churn"]) if s["churn"] else None))

    # оплати: щомісяця з дати реєстрації до відтоку/знімка
    pid = 0
    for s in salons:
        end = s["churn"] or SNAP
        d = s["signup"]
        while d <= end:
            pid += 1
            db.execute("INSERT INTO payments VALUES (?,?,?,?,?)", (pid, s["id"], d2s(d), s["price"], s["plan"]))
            m = d.month + 1; y = d.year + (m > 12); m = (m - 1) % 12 + 1
            d = dt.date(y, m, min(s["signup"].day, 28))

    # майстри
    mid = 0
    masters_by_salon = {}
    for s in salons:
        lo, hi = SEG[s["seg"]]["staff"]
        n = R.randint(lo, hi)
        lst = []
        for k in range(n):
            mid += 1
            if s["seg"] == "master":
                spec = R.choices(list(SPEC_SERV), [4, 2, 4, 1])[0]
            else:
                spec = R.choices(list(SPEC_SERV), [3, 3, 3, 1])[0]
            hired = s["signup"] if k < max(1, n - 1) else rand_date(s["signup"], s["churn"] or SNAP)
            nm = f"{R.choice(MASTER_NAMES)} {R.choice(SURN)}"
            db.execute("INSERT INTO masters VALUES (?,?,?,?,?)", (mid, s["id"], nm, spec, d2s(hired)))
            lst.append((mid, spec, hired))
        masters_by_salon[s["id"]] = lst

    # клієнти і записи
    cid = 0
    bid = 0
    for s in salons:
        a = max(s["signup"], BK_FROM); b = min(s["churn"] or SNAP, SNAP)
        if a > b: continue
        months = (b - a).days / 30.4
        lo, hi = SEG[s["seg"]]["visits"]
        nvis = int(R.randint(lo, hi) * months)
        pool_n = max(3, int(nvis * R.uniform(.25, .4)))
        pool = []
        for _ in range(pool_n):
            g = "f" if R.random() < .62 else "m"
            pool.append(dict(g=g, w=R.random() ** 2 + .05, dates=[]))
        weights = [p["w"] for p in pool]
        visits = []
        for _ in range(nvis):
            day = rand_date(a, b)
            c = R.choices(pool, weights)[0]
            c["dates"].append(day)
            visits.append((day, c))
        for c in pool:
            if not c["dates"]: continue
            cid += 1
            c["id"] = cid
            nm = f"{R.choice(CLIENT_F if c['g'] == 'f' else CLIENT_M)} {R.choice(SURN)}"
            by = R.randint(1965, 2007) if R.random() < .72 else None
            db.execute("INSERT INTO clients VALUES (?,?,?,?,?,?)", (cid, nm, c["g"], s["city"], by, d2s(min(c["dates"]))))
        visits.sort(key=lambda v: v[0])
        for day, c in visits:
            ms = [m for m in masters_by_salon[s["id"]] if m[2] <= day] or masters_by_salon[s["id"]][:1]
            m = R.choice(ms)
            spec = m[1]
            opts = SPEC_SERV[spec]
            if spec == "барбер" and c["g"] == "f": opts = [0]
            sv = R.choice(opts)
            base = SERVICES[sv][2]
            mult = {"master": .85, "small": 1.0, "large": 1.25}[s["seg"]]
            price = int(round(base * mult * R.choice([.9, 1, 1, 1, 1.1]) / 10) * 10)
            if day >= dt.date(2026, 7, 1) and s["seg"] == "small" and s["id"] % 2 == 0: rem = "viber"
            elif day >= dt.date(2026, 7, 1) and s["seg"] == "large": rem = R.choice(["viber", "sms"])
            else: rem = R.choices(["none", "sms"], [55, 45])[0]
            ns = {"master": .13, "small": .11, "large": .08}[s["seg"]]
            if rem == "viber": ns = ns * .6
            elif rem == "sms": ns = ns * .9
            x = R.random()
            status = "no_show" if x < ns else ("cancelled" if x < ns + .05 else "visited")
            ch = R.choices(["widget", "instagram", "phone", "app"], [38, 27, 20, 15])[0]
            bid += 1
            db.execute("INSERT INTO bookings VALUES (?,?,?,?,?,?,?,?,?,?)",
                       (bid, s["id"], m[0], c["id"], sv + 1, price, d2s(day), status, ch, rem))
    db.commit()
    # перемішаний порядок не потрібен; індекси для швидкості в браузері
    db.commit()
    db.execute("VACUUM")
    for t in ["salons", "masters", "services", "clients", "bookings", "payments"]:
        print(t, db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0])
    db.close()
    print("size", OUT.stat().st_size)

if __name__ == "__main__":
    main()
