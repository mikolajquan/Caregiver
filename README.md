# CareGiver

A fashion-editorial caregiver–client matching platform.

---

## 🚀 Quick Start

```bash
npm install
npm start
# → http://localhost:3000
```

---

## 🎨 Design Direction

**Fashion-editorial meets healthcare.** The UI draws from luxury editorial aesthetics:
- **Cormorant Garamond** display font (refined, serif authority)
- **Jost** body font (clean geometric sans)
- Palette: Deep charcoal · Warm ivory · Muted gold · Dusty rose
- Accent color bars unique to each caregiver
- Italic bio quotes, letter-spaced uppercase labels, gold underlines

---

## 👤 Caregivers (6)

| Name | Specialty Focus | Color |
|------|----------------|-------|
| **Jupiter Alaine** | Elderly Care, Dementia, Companionship | Warm gold |
| **Fleurimon Désir** | Pediatric Care, Special Needs, Development | Dusty rose |
| **Quan Minh Lê** | Post-Surgery, Mobility, Medication | Soft teal |
| **Mikolai Voss** | Mental Health, Autism, Behavioral | Cool slate |
| **Jupilai Tangaroa** | Elderly Care, Physical Therapy, Nutrition | Sage green |
| **Mikmon Osei** | Elderly Care, Dementia, Mobility | Amber |

## 👥 Clients (5)

| Name | Primary Needs | Age |
|------|--------------|-----|
| **Robert Harrison** | Elderly Care, Dementia, Medication | 78 |
| **Linda Park** | Post-Surgery Recovery, Mobility | 65 |
| **Tommy Nguyen** | Pediatric, Special Needs, Development | 9 |
| **James Okafor Sr.** | Elderly Care, Companionship, Nutrition | 82 |
| **Sofia Reyes-Mora** | Mental Health, Autism, Behavioral | 17 |

---

## 🧠 Matching Algorithm

5-factor weighted scoring (100 pts max):

| Factor | Max Pts | Logic |
|--------|---------|-------|
| Specialty Match | 40 | 15 pts per overlapping specialty/need |
| Availability | 30 | 7 pts per shared day |
| Location | 15 | 15 same city / 7 same region |
| Language | 10 | Any shared language |
| Experience | 5 | Years experience ÷ 2 |

---

## 📦 Tech Stack

- **Backend:** Node.js + Express (REST API)  
- **Frontend:** Vanilla HTML/CSS/JS — no build step needed  
- **Fonts:** Cormorant Garamond + Jost via Google Fonts  
- **Storage:** In-memory (swap arrays for MongoDB/PostgreSQL)

---

## 🔌 API Reference

```
GET    /api/caregivers           List caregivers
GET    /api/caregivers/:id       Single caregiver
POST   /api/caregivers           Add caregiver
GET    /api/clients              List clients
GET    /api/clients/:id          Single client
POST   /api/clients              Add client
GET    /api/match/client/:id     Ranked matches for client
POST   /api/match/confirm        Confirm a match { clientId, caregiverId }
GET    /api/matches              All matches (enriched)
PATCH  /api/matches/:id          Update match status
GET    /api/stats                Platform stats
```
