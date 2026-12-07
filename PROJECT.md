# IsdaPresyo: Fish Catch and Price Board

**Developer:** Dulmar Cagubcob (BSIT-3D) · **Users:** fisherfolk, landing site staff, public  
**Final pull request deadline:** Friday, December 4

---

## Problem statement

Fisherfolk landing their catch at the Sta. Lumina fish port sell to middlemen without knowing the day's going rate.
The municipal fisheries office has no daily record of catch volume by species.

## General objective

To develop a system that records daily catches and publishes a public price board by species.

## Core modules (deliver all of them)

- Fisherfolk registry and boat details
- Catch recording (species, kilos, price per kilo)
- Public price board showing today's average price per species
- Price trend per species over the past 30 days
- Monthly catch volume report

**Main CRUD resources (minimum):** Fisherfolk, Catches, Species  
**Key feature beyond CRUD:** Public price board with today's average price per species and a 30-day trend

## Who can do what

Landing site staff record catches and prices. Fisherfolk see only their own catches. The public can view the price
board only. A price cannot be recorded for a species that is not on the list.

---

## Requirements for every IT304 system

| Area | Requirement |
| --- | --- |
| Stack | React (Vite) frontend + PHP API in `api/` + MySQL in `database.sql`, on the IT304 template |
| Login and roles | Login with hashed passwords; every PHP endpoint checks the user's role on the server |
| CRUD | Full create, read, update, delete on at least 3 resources |
| Key feature | The feature above works and is enforced in PHP, not only in React |
| Security | Prepared statements only (`?` placeholders), no passwords in the code |
| Data | `database.sql` creates all tables and sample data, and can be imported twice. Your live site is public: sample data only |
| Design | Works on a phone and a laptop |
| Workflow | Work on `dev`; every release goes through a pull request to `main` |

## How to build it: **P**roblems **R**equire **D**ata, **A**PIs, **F**rontends, **T**ests

| Step | Do this | By |
| --- | --- | --- |
| 1. Problem | List the pain points above and what your system must guarantee | Nov 11 |
| 2. Requirements | Write your roles, resources and rules (who can do what) in your README | Nov 11 |
| 3. Database | `database.sql`: one table per resource, foreign keys, sample data | Nov 18 |
| 4. API | `api/*.php`: login, roles, CRUD, the key feature | Nov 25 |
| 5. Frontend | React pages, one per task, phone-friendly | Nov 25 |
| 6. Test and deploy | Try to break each rule, build, push to `dev`, open a pull request | Dec 4 |

## How you'll be graded (100 points)

Graded on your **live site**, released from `main`, against this file. Full rubric: ask your instructor for the IT304 Final Project Rubric.

| Criterion | Points |
| --- | --- |
| Core modules: every module above works | 25 |
| Key feature: works and is enforced in PHP | 20 |
| Login and roles: hashed passwords, roles checked in PHP | 15 |
| Database: `database.sql` with tables, foreign keys, sample data | 10 |
| Security: prepared statements, no secrets in the code | 10 |
| Design: usable on a phone and a laptop | 10 |
| Workflow: steady commits, pull request by Dec 4 | 10 |

AI tools are allowed, but you must be able to explain any part of your code during the demo.
