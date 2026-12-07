## My system: IsdaPresyo: Fish Catch and Price Board

**Developer:** Dulmar Cagubcob (BSIT-3D)

### The problem in my own words
Fisherfolk at the Sta. Lumina fish port sell their daily catch to middlemen without knowing the current market price per kilo. The municipal fisheries office also lacks a daily record of fish catch volume by species, making it difficult to monitor fish production and prices.

### Roles
| Role | What they can do |
| --- | --- |
| Landing Site Staff | Register fisherfolk, manage boat details, record daily catches, species, kilos, and prices. |
| Fisherfolk | View only their own catch records and catch history. |
| Public | View the public fish price board and average prices per species. |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| users | id, username, password_hash, role (staff / fisherfolk), fisherfolk_id (nullable, FK → fisherfolk.id), created_at |
| fisherfolk | id, full_name, contact_number, address, boat_name, boat_registration_no, boat_type, created_at |
| species | id, name, description, created_at |
| catches | id, fisherfolk_id (FK → fisherfolk.id), species_id (FK → species.id), recorded_by (FK → users.id), kilos, price_per_kilo, catch_date, created_at |

### Key feature
The system automatically computes and displays today's average price per kilo for each fish species based on recorded catches. It also shows the price trend for the last 30 days and provides monthly catch volume reports. This helps fisherfolk know the current fish prices and helps the municipal fisheries office monitor daily fish production.

### Rules (who can do what)
- Only landing site staff can register fisherfolk and record daily catches and prices.
- Fisherfolk can only view their own catch records and catch history.
- The public can view the fish price board without accessing private fisherfolk information.
- A catch cannot be recorded for a species that is not registered in the species list.
- The system automatically calculates the average price per kilo for each species using recorded catch data.
- Only authorized staff can add, update, or delete catch records and other system information.
