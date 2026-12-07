-- IsdaPresyo: Fish Catch and Price Board
-- Import in phpMyAdmin into YOUR OWN database (example: dulmar_isdapresyo).
-- Safe to import twice: tables are dropped and recreated.
-- Demo logins:  admin / admin@123 (staff)   2026-0001 .. 2026-0005 / fisher@123 (fisherfolk)

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS catches;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS species;
DROP TABLE IF EXISTS fisherfolk;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE fisherfolk (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  contact_number VARCHAR(20) NULL,
  address VARCHAR(255) NULL,
  boat_name VARCHAR(80) NULL,
  boat_registration_no VARCHAR(40) NULL UNIQUE,
  boat_type ENUM('motorized','non-motorized','other') NOT NULL DEFAULT 'motorized',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE species (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('staff','fisherfolk') NOT NULL,
  fisherfolk_id INT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_fisherfolk FOREIGN KEY (fisherfolk_id) REFERENCES fisherfolk(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE catches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fisherfolk_id INT NOT NULL,
  species_id INT NOT NULL,
  recorded_by INT NOT NULL,
  kilos DECIMAL(8,2) NOT NULL,
  price_per_kilo DECIMAL(8,2) NOT NULL,
  catch_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_catches_fisherfolk FOREIGN KEY (fisherfolk_id) REFERENCES fisherfolk(id),
  CONSTRAINT fk_catches_species FOREIGN KEY (species_id) REFERENCES species(id),
  CONSTRAINT fk_catches_user FOREIGN KEY (recorded_by) REFERENCES users(id),
  CONSTRAINT chk_kilos CHECK (kilos > 0),
  CONSTRAINT chk_price CHECK (price_per_kilo > 0),
  INDEX idx_catch_date (catch_date, species_id)
) ENGINE=InnoDB;

-- ---------- SAMPLE DATA (fake, safe for the public site) ----------
INSERT INTO fisherfolk (id, full_name, contact_number, address, boat_name, boat_registration_no, boat_type) VALUES
(1,'Juan Dela Cruz','09170000001','Purok 1, Sta. Lumina','Bagwis ni Juan','BR-2026-001','motorized'),
(2,'Maria Santos','09170000002','Purok 2, Sta. Lumina','Sirena','BR-2026-002','motorized'),
(3,'Pedro Reyes','09170000003','Purok 3, Sta. Lumina','Munting Alon','BR-2026-003','non-motorized'),
(4,'Ana Villanueva','09170000004','Purok 4, Sta. Lumina','Perlas','BR-2026-004','motorized'),
(5,'Jose Ramirez','09170000005','Purok 5, Sta. Lumina','Hangin','BR-2026-005','non-motorized');

INSERT INTO species (id, name, description) VALUES
(1,'Tuna','Yellowfin tuna'),
(2,'Bangus','Milkfish'),
(3,'Tilapia','Freshwater/brackish tilapia'),
(4,'Galunggong','Round scad'),
(5,'Pusit','Squid');

INSERT INTO users (id, username, password_hash, role, fisherfolk_id) VALUES
(1,'admin','$2y$10$H0XndZwuIfYuebNn4yoaqeb3cEKpWIPc3n7nZ0JE.jaIp2hkDosH.','staff',NULL),
(2,'2026-0001','$2y$10$Le1axLBpIgy1/DSXwEl3deiPEOHOU7BWFIdX89odKIqYpgP8S1hV6','fisherfolk',1),
(3,'2026-0002','$2y$10$Le1axLBpIgy1/DSXwEl3deiPEOHOU7BWFIdX89odKIqYpgP8S1hV6','fisherfolk',2),
(4,'2026-0003','$2y$10$Le1axLBpIgy1/DSXwEl3deiPEOHOU7BWFIdX89odKIqYpgP8S1hV6','fisherfolk',3),
(5,'2026-0004','$2y$10$Le1axLBpIgy1/DSXwEl3deiPEOHOU7BWFIdX89odKIqYpgP8S1hV6','fisherfolk',4),
(6,'2026-0005','$2y$10$Le1axLBpIgy1/DSXwEl3deiPEOHOU7BWFIdX89odKIqYpgP8S1hV6','fisherfolk',5);

-- Catches use CURDATE() so today's board and the 30-day trend always have data.
INSERT INTO catches (fisherfolk_id, species_id, recorded_by, kilos, price_per_kilo, catch_date) VALUES
(1,1,1,25.50,320.00,CURDATE()),
(2,1,1,18.00,340.00,CURDATE()),
(3,2,1,40.00,150.00,CURDATE()),
(4,4,1,60.00,130.00,CURDATE()),
(5,5,1,12.00,280.00,CURDATE()),
(1,2,1,35.00,145.00,CURDATE() - INTERVAL 1 DAY),
(2,1,1,20.00,330.00,CURDATE() - INTERVAL 2 DAY),
(3,4,1,55.00,125.00,CURDATE() - INTERVAL 3 DAY),
(4,3,1,30.00,110.00,CURDATE() - INTERVAL 5 DAY),
(5,1,1,22.00,310.00,CURDATE() - INTERVAL 7 DAY),
(1,5,1,10.00,270.00,CURDATE() - INTERVAL 10 DAY),
(2,2,1,45.00,155.00,CURDATE() - INTERVAL 14 DAY),
(3,1,1,19.00,300.00,CURDATE() - INTERVAL 20 DAY),
(4,4,1,50.00,120.00,CURDATE() - INTERVAL 27 DAY);

-- RULE TEST (should FAIL): species 999 is not in the species list.
-- Uncomment to see the database refuse it (the API also refuses it with HTTP 422):
-- INSERT INTO catches (fisherfolk_id, species_id, recorded_by, kilos, price_per_kilo, catch_date)
-- VALUES (1, 999, 1, 5.00, 100.00, CURDATE());
