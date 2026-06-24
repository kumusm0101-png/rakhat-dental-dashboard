"""
Генерация тестовых KPI-данных для дашборда сети "Рахат".
Запуск: python data/generate_data.py
"""

import json
import random
from datetime import datetime

random.seed(42)

MONTHS = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн",
          "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"]

# --- Реальные клиники ---
CLINICS = [
    {"id": 1, "name": "Чайковского 15а",       "address": "ул. Чайковского, 15а",                    "city": "Алматы",  "phone": "+7 (707) 900-88-72", "chairs": 16},
    {"id": 2, "name": "Нурлы-Тау",             "address": "пр. Аль-Фараби 17, БЦ Нурлы-Тау 4Б",     "city": "Алматы",  "phone": "+7 (707) 900-88-74", "chairs": 9},
    {"id": 3, "name": "Абая 58А",               "address": "пр. Абая, 58А",                           "city": "Алматы",  "phone": "+7 (707) 900-88-20", "chairs": 11},
    {"id": 4, "name": "Жетысу-3",               "address": "мкр. Жетысу-3, дом 2а",                   "city": "Алматы",  "phone": "+7 (707) 900-88-26", "chairs": 8},
    {"id": 5, "name": "Таугуль",                "address": "мкр. Таугуль, дом 46/1",                  "city": "Алматы",  "phone": "+7 (707) 900-88-25", "chairs": 7},
    {"id": 6, "name": "Зорге 8а",               "address": "ул. Р. Зорге, 8а",                        "city": "Алматы",  "phone": "+7 (707) 900-88-35", "chairs": 9},
    {"id": 7, "name": "Астана",                 "address": "ЖК «Москва»",                             "city": "Астана",  "phone": "+7 (707) 900-88-15", "chairs": 8},
    {"id": 8, "name": "Атырау",                 "address": "ул. М. Утемисова, 125Б",                  "city": "Атырау",  "phone": "+7 (707) 900-88-16", "chairs": 9},
]

def gen_series(base, growth_pct, months=12, noise=0.05):
    vals, v = [], base
    for _ in range(months):
        vals.append(round(v * (1 + random.uniform(-noise, noise)), 1))
        v *= (1 + growth_pct / 100 / 12)
    return vals

# --- KPI по месяцам (сеть) ---
kpi_monthly = {
    "labels": MONTHS,
    "primary_patients":   gen_series(320, 18, noise=0.08),
    "call_conversion":    gen_series(52,  10, noise=0.04),
    "noshow_rate":        gen_series(18, -25, noise=0.06),
    "chair_load":         gen_series(62,  14, noise=0.04),
    "avg_check":          gen_series(4800, 12, noise=0.05),
    "revenue_per_chair":  gen_series(28000, 15, noise=0.06),
    "nps":                gen_series(38,  20, noise=0.07),
    "rating":             gen_series(4.4,  3, noise=0.01),
}

# --- Снэпшот по клиникам ---
clinics_data = []
for c in CLINICS:
    clinics_data.append({
        **c,
        "primary_patients":  random.randint(200, 480),
        "call_conversion":   round(random.uniform(48, 71), 1),
        "noshow_rate":       round(random.uniform(9, 22), 1),
        "chair_load":        round(random.uniform(58, 82), 1),
        "avg_check":         random.randint(18000, 55000),
        "revenue_per_chair": random.randint(55000, 180000),
        "nps":               random.randint(28, 72),
        "rating":            round(random.uniform(4.3, 5.0), 1),
        "active_staff":      random.randint(8, 30),
    })

# --- Воронка ---
funnel = {
    "stages": [
        "Входящий лид",
        "Ответ ≤ 30 сек",
        "Запись на приём",
        "Подтверждение (no-show)",
        "Первичный приём",
        "Принятый план лечения",
        "Завершение лечения"
    ],
    "current": [1000, 870, 530, 477, 429, 300, 240],
    "target":  [1000, 950, 700, 630, 567, 425, 355],
}

# --- Услуги и цены (реальные) ---
services = [
    {"category": "Диагностика",    "name": "Консультация врача",     "price": 0,       "price_label": "Бесплатно"},
    {"category": "Диагностика",    "name": "3D-снимок",              "price": 5000,    "price_label": "от 5 000 ₸"},
    {"category": "Диагностика",    "name": "Панорамный снимок",      "price": 5000,    "price_label": "5 000 ₸"},
    {"category": "Лечение",        "name": "Лечение кариеса",        "price": 20000,   "price_label": "от 20 000 ₸"},
    {"category": "Лечение",        "name": "Лечение корневых каналов","price": 30000,  "price_label": "от 30 000 ₸"},
    {"category": "Лечение",        "name": "Удаление зуба",          "price": 12000,   "price_label": "от 12 000 ₸"},
    {"category": "Гигиена",        "name": "Профгигиена",            "price": 25000,   "price_label": "от 25 000 ₸"},
    {"category": "Гигиена",        "name": "Отбеливание зубов",      "price": 110000,  "price_label": "от 110 000 ₸"},
    {"category": "Детская",        "name": "Лечение молочных зубов", "price": 16000,   "price_label": "от 16 000 ₸"},
    {"category": "Имплантация",    "name": "Имплантация зуба",       "price": 75000,   "price_label": "от 75 000 ₸"},
    {"category": "Ортодонтия",     "name": "Брекеты",                "price": 150000,  "price_label": "от 150 000 ₸"},
    {"category": "Ортопедия",      "name": "Коронка",                "price": 45000,   "price_label": "от 45 000 ₸"},
]

# --- Дорожная карта ---
roadmap = {
    "phases": [
        {
            "name": "Фаза 1: Фундамент",
            "months": "1–3", "color": "#3B82F6",
            "tasks": [
                {"task": "Аудит оргструктуры и P&L всех 8 клиник", "owner": "Генеральный директор", "month": 1, "status": "done"},
                {"task": "Назначение управляющих клиниками",        "owner": "COO",                  "month": 1, "status": "done"},
                {"task": "Аудит источников трафика и конверсии",    "owner": "CMO",                  "month": 1, "status": "done"},
                {"task": "Внедрение единой МИС",                    "owner": "COO + IT",             "month": 3, "status": "in_progress"},
                {"task": "Скрипты для администраторов",             "owner": "CMO",                  "month": 2, "status": "in_progress"},
                {"task": "Автоматизация сбора отзывов",             "owner": "CMO",                  "month": 2, "status": "todo"},
                {"task": "Реактивация базы (1-я волна)",            "owner": "CMO",                  "month": 3, "status": "todo"},
                {"task": "Система мотивации врачей",                "owner": "Мед. директор + CFO",  "month": 3, "status": "todo"},
            ]
        },
        {
            "name": "Фаза 2: Рост потока",
            "months": "4–9", "color": "#10B981",
            "tasks": [
                {"task": "Digital-реклама (контекст + SEO)",        "owner": "CMO",                  "month": 4, "status": "todo"},
                {"task": "Реферальная программа",                   "owner": "CMO",                  "month": 4, "status": "todo"},
                {"task": "Переговоры с ДМС и корпорат. клиентами", "owner": "Генеральный директор",  "month": 6, "status": "todo"},
                {"task": "Программа абонементов",                   "owner": "CMO + CFO",            "month": 5, "status": "todo"},
                {"task": "Обучение врачей (планы лечения)",         "owner": "Мед. директор",        "month": 6, "status": "todo"},
                {"task": "Расширение часов работы топ-клиник",      "owner": "COO",                  "month": 6, "status": "todo"},
                {"task": "Бренд-кампания «33 года рядом»",          "owner": "CMO",                  "month": 7, "status": "todo"},
            ]
        },
        {
            "name": "Фаза 3: Лидерство",
            "months": "10–24", "color": "#8B5CF6",
            "tasks": [
                {"task": "Анализ результатов и корректировка",      "owner": "Генеральный директор",  "month": 10, "status": "todo"},
                {"task": "Масштабирование лучших практик",          "owner": "COO",                   "month": 12, "status": "todo"},
                {"task": "Развитие высокомаржинальных направлений", "owner": "Мед. директор",         "month": 18, "status": "todo"},
                {"task": "Оценка расширения сети",                  "owner": "Генеральный директор",  "month": 24, "status": "todo"},
            ]
        }
    ]
}

output = {
    "generated_at": datetime.now().isoformat(),
    "brand": {
        "name": "Рахат",
        "full_name": "Стоматологическая сеть «Рахат»",
        "founded": 1993,
        "years": 33,
        "slogan": "Лучшая клиника Казахстана",
        "total_chairs": sum(c["chairs"] for c in CLINICS),
        "total_clinics": len(CLINICS),
        "cities": ["Алматы", "Астана", "Атырау"],
        "callcenter": "+7 (707) 900-88-20",
        "hours": "Пн–Пт 08:00–20:00 · Сб 09:00–15:00",
        "stats": {
            "doctors": 200,
            "caries_treated": 1250000,
            "canals_treated": 800000,
            "implants": 15000,
        },
        "guarantees": {
            "fillings": "до 2 лет",
            "crowns": "до 5 лет",
            "implants": "пожизненно",
        }
    },
    "kpi_monthly": kpi_monthly,
    "clinics": clinics_data,
    "funnel": funnel,
    "services": services,
    "roadmap": roadmap,
    "targets": {
        "primary_patients_12m": 40,
        "call_conversion_12m": 70,
        "noshow_12m": 12,
        "chair_load_12m": 80,
        "revenue_per_chair_18m": 35,
        "avg_check_12m": 15,
        "rating_12m": 4.8,
    }
}

with open("data/kpi_data.json", "w", encoding="utf-8") as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

print("Done. Clinics:", len(CLINICS), "| Total chairs:", sum(c["chairs"] for c in CLINICS))
