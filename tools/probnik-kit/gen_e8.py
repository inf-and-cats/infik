# -*- coding: utf-8 -*-
"""Генератор банка пробника для задания 8 (Комбинаторика).

Собирает content/probnik/e8.json из параметризованных вариантов шести подтипов:
first, last, count, numbers, distinct, code. Ответы считает настоящим Python
(itertools.product / permutations), поэтому они совпадают с мини-Python приложения.

Запуск:  python gen_e8.py
Выход:   content/probnik/e8.json (рядом с репозиторием, путь вычисляется от этого файла).
"""
import html as _html
import json
import os
import random
from itertools import product, permutations

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT = os.path.join(ROOT, "content", "probnik", "e8.json")

# Буквы без Ё и Й: иначе JS-сортировка по кодовым точкам даст неверный алфавитный порядок.
POOL = "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ"
DIGITS16 = "0123456789ABCDE"

SUBTYPES = ["first", "last", "count", "numbers", "distinct", "code"]
LES = {"first": "e8l3", "last": "e8l3", "count": "e8l4", "numbers": "e8l5", "distinct": "e8l6", "code": "e8l4"}
TAG = {"first": "вывод", "last": "вывод", "count": "условие", "numbers": "условие", "distinct": "перебор", "code": "условие"}


def rnd_letters(rng, n):
    return "".join(rng.sample(POOL, n))


def rnd_word_task(rng):
    """Общие параметры для задач про слова: алфавит, длина, пара/непара, первая буква, буква счётчика."""
    n = rng.randint(5, 6)
    letters = rnd_letters(rng, n)
    L = rng.choice([5, 6])
    par = rng.choice([0, 1])  # 0 — чётный номер, 1 — нечётный
    # первые буквы, с которых слово НЕ начинается (2–3 штуки)
    first_n = rng.randint(2, 3)
    bad_first = "".join(rng.sample(letters, first_n))
    # буква, которую считаем, и сколько раз
    cnt_letter = rng.choice(letters)
    cnt_op = rng.choice([">=", "=="])
    cnt_k = 2  # «не менее двух» или «ровно две» — как в официальных задачах
    return dict(letters=letters, L=L, par=par, bad_first=bad_first,
                cnt_letter=cnt_letter, cnt_op=cnt_op, cnt_k=cnt_k)


def words_begin(letters, L, m=6):
    ws = ["".join(p) for p in product(sorted(letters), repeat=L)]
    return ws[:m]


def cond_word(par, bad_first, cnt_letter, cnt_op, cnt_k):
    par_s = "n % 2 == 0" if par == 0 else "n % 2 != 0"
    op = cnt_op
    return f"if {par_s} and x[0] not in '{bad_first}' and x.count('{cnt_letter}') {op} {cnt_k}:"


def program_first(t, break_=True):
    L = t["L"]
    return ("from itertools import product\n"
            f"letters = sorted('{t['letters']}')\n"
            f"words = product(letters, repeat={L})\n"
            "for n, x in enumerate(words, start=1):\n"
            "    x = ''.join(x)\n"
            f"    {cond_word(t['par'], t['bad_first'], t['cnt_letter'], t['cnt_op'], t['cnt_k'])}\n"
            "        print(n)\n" + ("        break" if break_ else "")).rstrip()


def program_count(t):
    L = t["L"]
    bad = " and ".join(f"'{c}' not in x" for c in t["bad_letters"])
    return ("from itertools import product\n"
            f"letters = sorted('{t['letters']}')\n"
            f"words = product(letters, repeat={L})\n"
            "k = 0\n"
            "for n, x in enumerate(words, start=1):\n"
            "    x = ''.join(x)\n"
            f"    if n % 2 != 0 and {bad} and x.count('{t['cnt_letter']}') == {t['cnt_k']}:\n"
            "        k += 1\n"
            "print(k)")


def solve_first(t):
    ws = ["".join(p) for p in product(sorted(t["letters"]), repeat=t["L"])]
    par, bad, cl, op, k = t["par"], t["bad_first"], t["cnt_letter"], t["cnt_op"], t["cnt_k"]
    for n, x in enumerate(ws, start=1):
        if (n % 2 == 0) == (par == 0) and x[0] not in bad:
            if (op == ">=" and x.count(cl) >= k) or (op == "==" and x.count(cl) == k):
                return n
    return None


def solve_last(t):
    ws = ["".join(p) for p in product(sorted(t["letters"]), repeat=t["L"])]
    par, bad, cl, op, k = t["par"], t["bad_first"], t["cnt_letter"], t["cnt_op"], t["cnt_k"]
    ans = None
    cnt = 0
    for n, x in enumerate(ws, start=1):
        if (n % 2 == 0) == (par == 0) and x[0] not in bad:
            if (op == ">=" and x.count(cl) >= k) or (op == "==" and x.count(cl) == k):
                ans = n
                cnt += 1
    return ans, cnt


def build_first(rng):
    t = rnd_word_task(rng)
    ans = solve_first(t)
    code = program_first(t, break_=True)
    wrong = [
        program_first(t, break_=False),                    # без break — это про последнее
        program_first(dict(t, par=1 - t["par"]), True),    # перепутали чётность
        program_first(dict(t, cnt_op=">=" if t["cnt_op"] == "==" else "=="), True),  # перепутали ровно/не менее
    ]
    par_word = "чётным" if t["par"] == 0 else "нечётным"
    letters_s = ", ".join(t["letters"])
    L = t["L"]
    short = f"{num2rus(L)}буквенные слова из букв {letters_s} в алфавитном порядке. Первое слово с {par_word} номером, не начинается с {human_or(t['bad_first'])}, {t['cnt_letter']} {t['cnt_op']} {t['cnt_k']}."
    begin = words_begin(t["letters"], t["L"])
    full = (f"Все {num2rus(L)}-буквенные слова, составленные из букв {letters_s}, записаны в алфавитном порядке и пронумерованы. "
            f"Вот начало списка: {' '.join(f'{i}. {w}' for i, w in enumerate(begin, 1))}. "
            f"Определите, под каким номером в этом списке стоит первое слово с {par_word} номером, "
            f"которое не начинается с букв {human_or(t['bad_first'])} и при этом содержит в своей записи "
            f"{cnt_phrase(t['cnt_op'], t['cnt_k'], t['cnt_letter'])}.")
    return _wrap("first", t, ans, code, wrong, short, full)


def build_last(rng):
    t = rnd_word_task(rng)
    ans, mc = solve_last(t)
    code = program_first(t, break_=False)
    wrong = [
        program_first(t, break_=True),                     # поставили break
        program_first(dict(t, par=1 - t["par"]), False),   # перепутали чётность
        program_first(dict(t, cnt_op=">=" if t["cnt_op"] == "==" else "=="), False),
    ]
    par_word = "чётным" if t["par"] == 0 else "нечётным"
    letters_s = ", ".join(t["letters"])
    short = f"{num2rus(t['L'])}буквенные слова из букв {letters_s}. Последнее слово с {par_word} номером, не начинается с {human_or(t['bad_first'])}, {t['cnt_letter']} {t['cnt_op']} {t['cnt_k']}."
    begin = words_begin(t["letters"], t["L"])
    full = (f"Все {num2rus(t['L'])}-буквенные слова, составленные из букв {letters_s}, записаны в алфавитном порядке и пронумерованы. "
            f"Вот начало списка: {' '.join(f'{i}. {w}' for i, w in enumerate(begin, 1))}. "
            f"Определите, под каким номером в этом списке стоит последнее слово с {par_word} номером, "
            f"которое не начинается с букв {human_or(t['bad_first'])} и при этом содержит в своей записи "
            f"{cnt_phrase(t['cnt_op'], t['cnt_k'], t['cnt_letter'])}.")
    v = _wrap("last", t, ans, code, wrong, short, full)
    v["_mc"] = mc
    return v


def build_count(rng):
    n = rng.randint(6, 6)
    letters = rnd_letters(rng, n)
    L = 6
    # запрещённые буквы (2–3) и две буквы-счётчика
    bad_n = rng.randint(2, 3)
    bad_letters = "".join(rng.sample(letters, bad_n))
    rest = [c for c in letters if c not in bad_letters]
    cnt_letter = rng.choice(rest)
    cnt_k = rng.choice([1, 2])
    t = dict(letters=letters, L=L, bad_letters=bad_letters, cnt_letter=cnt_letter, cnt_k=cnt_k)
    code = program_count(t)
    ws = ["".join(p) for p in product(sorted(letters), repeat=L)]
    ans = sum(1 for n, x in enumerate(ws, start=1) if n % 2 != 0 and all(c not in x for c in bad_letters) and x.count(cnt_letter) == cnt_k)
    bad_cond = " and ".join(f"'{c}' not in x" for c in bad_letters)
    wrong = [
        program_count(dict(t, bad_letters="".join(rng.sample(letters, 1)))),  # забыли часть запретов
        ("from itertools import product\n"
         f"letters = sorted('{letters}')\n"
         f"words = product(letters, repeat={L})\n"
         "for n, x in enumerate(words, start=1):\n"
         "    x = ''.join(x)\n"
         f"    if n % 2 != 0 and {bad_cond} and x.count('{cnt_letter}') == {cnt_k}:\n"
         "        print(n)"),                                       # печатает номер, а не количество
        program_count(dict(t, cnt_k=1 if cnt_k == 2 else 2)),       # перепутали количество
    ]
    letters_s = ", ".join(letters)
    short = f"Слова из букв {letters_s}. Количество слов с нечётными номерами, без букв {human_or(bad_letters)}, {cnt_letter} ровно {cnt_k}."
    begin = words_begin(letters, L)
    full = (f"Все {num2rus(L)}-буквенные слова, составленные из букв {letters_s}, записаны в алфавитном порядке и пронумерованы. "
            f"Вот начало списка: {' '.join(f'{i}. {w}' for i, w in enumerate(begin, 1))}. "
            f"Определите в этом списке количество слов с нечётными номерами, в записи которых не содержится ни одной из букв {human_or(bad_letters)} "
            f"и при этом имеется ровно {'одна' if cnt_k == 1 else 'две'} буква{' ' if cnt_k == 1 else 'ы'} {cnt_letter}.")
    return _wrap("count", t, ans, code, wrong, short, full)


def build_numbers(rng):
    # base^L должно влезать в лимит product мини-Python (200 000): 11^5 = 161 051 — ок, 12^5 — нет
    base = rng.randint(7, 11)
    L = rng.choice([5])
    digits = DIGITS16[:base]
    # ровно m раз цифра D, не более t раз цифра E (D != E)
    D = rng.choice(digits[1:])  # не 0, чтобы не пересекалось с первой цифрой
    E = rng.choice([c for c in digits if c != D and c != "0"])
    m = rng.choice([1, 2])
    t = rng.choice([1, 2, 3])
    code = ("from itertools import product\n"
            f"digits = '{digits}'\n"
            f"nums = product(digits, repeat={L})\n"
            "k = 0\n"
            "for x in nums:\n"
            "    x = ''.join(x)\n"
            f"    if x[0] != '0' and x.count('{D}') == {m} and x.count('{E}') <= {t}:\n"
            "        k += 1\n"
            "print(k)")
    ans = sum(1 for x in map("".join, product(digits, repeat=L)) if x[0] != "0" and x.count(D) == m and x.count(E) <= t)
    wrong = [
        "from itertools import product\n"
        f"digits = '{digits}'\n"
        f"nums = product(digits, repeat={L})\n"
        "k = 0\n"
        "for x in nums:\n"
        "    x = ''.join(x)\n"
        f"    if x.count('{D}') == {m} and x.count('{E}') <= {t}:\n"
        "        k += 1\n"
        "print(k)",  # без проверки первой цифры
        "from itertools import product\n"
        f"digits = '{digits}'\n"
        f"nums = product(digits, repeat={L})\n"
        "k = 0\n"
        "for x in nums:\n"
        "    x = ''.join(x)\n"
        f"    if x[0] != '0' and x.count('{D}') == {m} and x.count('{E}') >= {t}:\n"
        "        k += 1\n"
        "print(k)",  # перепутали не более / не менее
        "from itertools import product\n"
        f"digits = '{digits}'\n"
        f"nums = product(digits, repeat={L})\n"
        "for x in nums:\n"
        "    x = ''.join(x)\n"
        f"    if x[0] != '0' and x.count('{D}') == {m} and x.count('{E}') <= {t}:\n"
        "        print(x)",  # печатает числа, а не количество
    ]
    short = (f"{base}-ричные {num2rus(L)}-значные числа: ровно {'одну' if m == 1 else 'две'} цифр{'у' if m == 1 else 'ы'} {D}, "
             f"не более {'одной' if t == 1 else 'двух' if t == 2 else 'трёх'} цифр{'ы' if t == 1 else ''} {E}.")
    full = (f"Определите количество {base}-ричных {num2rus(L)}-значных чисел, в записи которых "
            f"ровно {'одна' if m == 1 else 'две'} цифра{' ' if m == 1 else 'ы'} {D} "
            f"и не более {'одной' if t == 1 else 'двух' if t == 2 else 'трёх'} цифр{'ы' if t == 1 else ''} {E}.")
    return _wrap("numbers", dict(base=base, L=L, D=D, E=E), ans, code, wrong, short, full)


def build_distinct(rng):
    base = rng.choice([8, 9, 10])
    L = rng.choice([4, 5]) if base == 10 else 5
    digits = DIGITS16[:base]
    drop = rng.choice(list(digits[1:]) + [None])
    if drop is not None:
        digits = digits.replace(drop, "")
    code = ("from itertools import permutations\n"
            f"digits = '{digits}'\n"
            f"nums = permutations(digits, {L})\n"
            "k = 0\n"
            "for x in nums:\n"
            "    x = ''.join(x)\n"
            "    if x[0] != '0':\n"
            "        ok = True\n"
            f"        for i in range({L - 1}):\n"
            "            if int(x[i]) % 2 == int(x[i + 1]) % 2:\n"
            "                ok = False\n"
            "        if ok:\n"
            "            k += 1\n"
            "print(k)")
    ans = 0
    for x in map("".join, permutations(digits, L)):
        if x[0] != "0":
            if all(int(x[i]) % 2 != int(x[i + 1]) % 2 for i in range(L - 1)):
                ans += 1
    wrong = [
        "from itertools import product\n"
        f"digits = '{digits}'\n"
        f"nums = product(digits, repeat={L})\n"
        "k = 0\n"
        "for x in nums:\n"
        "    x = ''.join(x)\n"
        "    if x[0] != '0':\n"
        "        k += 1\n"
        "print(k)",  # product вместо permutations
        "from itertools import permutations\n"
        f"digits = '{digits}'\n"
        f"nums = permutations(digits, {L})\n"
        "k = 0\n"
        "for x in nums:\n"
        "    x = ''.join(x)\n"
        "    if x[0] != '0':\n"
        "        k += 1\n"
        "print(k)",  # без проверки соседей
        "from itertools import permutations\n"
        f"digits = '{digits}'\n"
        f"nums = permutations(digits, {L})\n"
        "k = 0\n"
        "for x in nums:\n"
        "    x = ''.join(x)\n"
        f"    if x[0] != '0' and x.count('5') == 1:\n"
        "        k += 1\n"
        "print(k)",  # лишнее условие на пятёрку
    ]
    base_name = {8: "восьмеричных", 9: "девятеричных", 10: "десятичных"}[base]
    drop_txt = f", не содержащих в своей записи цифру {drop}" if drop else ""
    short = f"{base_name} {L}-значные числа: все цифры различны{drop_txt}, соседи разной чётности."
    full = (f"Сколько существует {base_name} {num2rus(L)}-значных чисел{drop_txt}, "
            f"в которых все цифры различны и никакие две чётные или две нечётные цифры не стоят рядом?")
    return _wrap("distinct", dict(base=base, L=L), ans, code, wrong, short, full)


def build_code(rng):
    n = rng.randint(6, 7)
    letters = rnd_letters(rng, n)
    L = 5
    # гласные (первая буква не из них) и согласные (последняя не из них)
    vowels_pool = [c for c in letters if c in "АЕИОУЭЮЯ"]
    if not vowels_pool:
        vowels_pool = [letters[0]]
    bad_first = "".join(rng.sample(vowels_pool, min(2, len(vowels_pool))))
    cons = [c for c in letters if c not in bad_first]
    bad_last = "".join(rng.sample(cons, min(2, len(cons))))
    code = ("from itertools import product\n"
            f"letters = '{letters}'\n"
            f"words = product(letters, repeat={L})\n"
            "k = 0\n"
            "for x in words:\n"
            "    x = ''.join(x)\n"
            f"    if x[0] not in '{bad_first}' and x[-1] not in '{bad_last}':\n"
            "        k += 1\n"
            "print(k)")
    ans = sum(1 for x in map("".join, product(letters, repeat=L)) if x[0] not in bad_first and x[-1] not in bad_last)
    wrong = [
        "from itertools import product\n"
        f"letters = '{letters}'\n"
        f"words = product(letters, repeat={L})\n"
        "k = 0\n"
        "for x in words:\n"
        "    x = ''.join(x)\n"
        f"    if x[0] in '{bad_first}' and x[-1] not in '{bad_last}':\n"
        "        k += 1\n"
        "print(k)",  # перепутали not in / in
        "from itertools import product\n"
        f"letters = '{letters}'\n"
        f"words = product(letters, repeat={L})\n"
        "k = 0\n"
        "for x in words:\n"
        "    x = ''.join(x)\n"
        f"    if x[0] not in '{bad_first}' and x[-1] in '{bad_last}':\n"
        "        k += 1\n"
        "print(k)",  # перепутали последнюю букву
        "from itertools import product\n"
        f"letters = '{letters}'\n"
        f"words = product(letters, repeat={L})\n"
        "for x in words:\n"
        "    x = ''.join(x)\n"
        f"    if x[0] not in '{bad_first}' and x[-1] not in '{bad_last}':\n"
        "        print(x)",  # печатает слова, а не количество
    ]
    letters_s = ", ".join(letters)
    short = f"Кодовые слова из букв {letters_s}: не начинаются с {bad_first}, не оканчиваются на {bad_last}."
    full = (f"Виктор составляет таблицу кодовых слов для передачи сообщений. В качестве кодовых слов Виктор использует {L}-буквенные слова, "
            f"в которых могут быть только буквы {letters_s}, причём слово не должно начинаться с букв{'ы' if len(bad_first) == 1 else ''} {human_or(bad_first)} "
            f"и не должно оканчиваться на букв{'у' if len(bad_last) == 1 else 'ы'} {human_or(bad_last)}. Сколько всего различных кодовых слов может использовать Виктор?")
    return _wrap("code", dict(letters=letters, L=L), ans, code, wrong, short, full)


def _wrap(subtype, params, ans, code, wrong, short, full):
    rng = random.Random(f"{subtype}-{short}")
    # html — многострочный код в <pre> (иначе .opt code схлопнется в одну строку), code — для проверки синтаксиса
    options = [{"code": c, "html": "<pre>" + _html.escape(c, quote=False) + "</pre>"} for c in [code] + wrong]
    order = list(range(len(options)))
    rng.shuffle(order)
    options = [options[i] for i in order]
    answer_idx = order.index(0)
    why = {
        "first": "Первое слово: после print(n) ставим break. Условие — чётность номера, первая буква и счёт букв.",
        "last": "Последнее слово: break не ставим, ответ — последняя строка вывода.",
        "count": "Считаем счётчиком k и печатаем print(k). Запрещённые буквы — not in.",
        "numbers": "У числа первая цифра не ноль. Считаем счётчиком k.",
        "distinct": "Все цифры различны — permutations, а соседей по чётности проверяем флажком.",
        "code": "Кодовые слова: первая буква не из одних, последняя не из других. Считаем k.",
    }[subtype]
    hint = {
        "first": "Первое слово останавливается через break, а не перебирается до конца.",
        "last": "Для последнего слова break не нужен.",
        "count": "Ищем количество, значит в конце print(k), а не print(n).",
        "numbers": "Не забудь: первая цифра числа не ноль.",
        "distinct": "Различные цифры — это permutations, а не product.",
        "code": "Проверяй первую и последнюю букву отдельно.",
    }[subtype]
    return {
        "id": None,
        "task": 8,
        "type": subtype,
        "src": "Тип из демоверсии ЕГЭ 2027" if subtype in ("first", "last", "count") else "Тип из реальных вариантов ЕГЭ",
        "short": short,
        "full": full,
        "fullHtml": _full_html(full),
        "answer": ans,
        "steps": [
            {
                "type": "choice",
                "kind": "Программа",
                "title": "Какая программа решает задачу?",
                "options": options,
                "answer": answer_idx,
                "why": why,
                "hint": hint,
                "tag": TAG[subtype],
                "les": LES[subtype],
            },
            {
                "type": "combo",
                "mode": "answer",
                "kind": "Бланк ответа",
                "title": "Запусти программу и запиши ответ",
                "code": code,
                "answer": ans,
                "ph": "Ответ",
                "why": f"Ответ: {ans}.",
                "hint": "Перечитай последнее предложение условия: что именно записать в ответ.",
                "tag": "ответ",
                "les": LES[subtype],
            },
        ],
    }


def _full_html(full):
    # простое форматирование: абзацы по переводам строк, жирные ключевые фрагменты уже не выделяем
    return "<p>" + full.replace("\n", "</p><p>") + "</p>"


def num2rus(n):
    return {4: "четырёх", 5: "пяти", 6: "шести", 7: "семи"}.get(n, str(n))


def human_or(s):
    return " или ".join(s)


def cnt_phrase(op, k, letter):
    """«не менее двух букв С» / «ровно две буквы С» — для формулировки условия."""
    if op == ">=":
        return f"не менее {'одной' if k == 1 else 'двух'} букв{'ы' if k == 1 else ''} {letter}"
    return f"ровно {'одну' if k == 1 else 'две'} букв{'у' if k == 1 else 'ы'} {letter}"


def _good(v):
    ans = v["answer"]
    if ans is None:
        return False
    if v["type"] in ("count", "numbers", "distinct", "code") and ans == 0:
        return False
    if v["type"] in ("first", "last") and ans < 100:
        return False
    if v["type"] == "last" and v.get("_mc", 0) > 5000:
        return False
    return True


def _make(builder, seed):
    for attempt in range(120):
        v = builder(random.Random(f"{seed}-{attempt}"))
        if _good(v):
            return v
    raise RuntimeError(f"не удалось собрать вариант {seed}")


def _check_all(bank):
    import contextlib
    import io
    bad = 0
    for v in bank["train"] + bank["week"]:
        # ответ должен совпадать с выводом программы
        code = v["steps"][1]["code"]
        buf = io.StringIO()
        try:
            with contextlib.redirect_stdout(buf):
                exec(code, {})
            out = buf.getvalue().strip()
            got = out.split()[-1] if v["type"] == "last" else out
            if got != str(v["answer"]):
                print("ANSWER MISMATCH", v["id"], v["type"], "got", got, "ans", v["answer"])
                bad += 1
        except Exception as e:
            print("CODE ERROR", v["id"], v["type"], repr(e))
            bad += 1
        # все варианты программ должны быть синтаксически верными
        for o in v["steps"][0]["options"]:
            try:
                compile(o["code"], "<e8>", "exec")
            except SyntaxError as e:
                print("SYNTAX", v["id"], repr(e), o["code"][:80])
                bad += 1
    return bad


def main():
    builders = [build_first, build_last, build_count, build_numbers, build_distinct, build_code]
    train, week = [], []
    for i in range(100):
        v = _make(builders[i % len(builders)], f"train-{i}")
        v["id"] = f"e8-{1000 + i}"
        train.append(v)
    for i in range(40):
        v = _make(builders[i % len(builders)], f"week-{i}")
        v["id"] = f"e8-{50000 + i}"
        week.append(v)
    bank = {"task": 8, "train": train, "week": week}
    print("check errors:", _check_all(bank))
    for v in train + week:
        v.pop("_mc", None)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(bank, f, ensure_ascii=False, separators=(",", ":"))
    print("saved", OUT, "train", len(train), "week", len(week))
    from collections import Counter
    print("train answers sample:", [v["answer"] for v in train[:12]])
    print("subtypes:", Counter(v["type"] for v in train))


if __name__ == "__main__":
    main()
