-- Création de la base (à exécuter une seule fois, en tant que superutilisateur postgres)
-- CREATE DATABASE projet2db;

-- Se connecter à la base projet2db avant d'exécuter la suite :
-- \c projet2db

CREATE TABLE IF NOT EXISTS medecin (
    idmed       SERIAL PRIMARY KEY,
    nom         VARCHAR(150) NOT NULL,
    daneais     DATE NOT NULL,
    photo       TEXT
);

-- Quelques données de test (optionnel)
INSERT INTO medecin (nom, daneais, photo) VALUES
('Dr. Rakoto Andry', '1980-05-12', 'https://randomuser.me/api/portraits/men/32.jpg'),
('Dr. Rasoa Voahangy', '1975-11-03', 'https://randomuser.me/api/portraits/women/44.jpg'),
('Dr. Rabe Tovo', '1990-02-20', NULL);
