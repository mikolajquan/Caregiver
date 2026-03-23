# CCConnect — Caregiver & Client Matching

A caregiver–client matching platform.

## Quick Start

```bash
npm install
npm start
# → http://localhost:3000
```

## People

**6 Caregivers:** Jupiter Alaine · Fleurimon Désir · Quan Minh Lê · Mikolai Voss · Jupilai Tangaroa · Mikmon Osei

**5 Clients:** Robert Harrison · Linda Park · Tommy Nguyen · James Okafor · Sofia Reyes

## Matching (100 pts max)

| Factor | Pts |
|--------|-----|
| Specialty overlap | 40 max |
| Availability days | 30 max |
| Location | 15 |
| Language | 10 |
| Experience | 5 |

## API

```
GET  /api/caregivers
GET  /api/clients
POST /api/clients
GET  /api/match/client/:id
POST /api/match/confirm
GET  /api/matches
PATCH /api/matches/:id
GET  /api/stats
```