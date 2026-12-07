-- PeriTrack · Stock (Figma 06 · Stock, 06a / 06b Add stock). MariaDB 10.3+ / MySQL 8.0.16+.
-- Run in phpMyAdmin with your PeriTrack database selected (the one that has `locations`).
-- Matches src/models/stock.ts.

-- Categories for "Other product" (06b Category dropdown).
CREATE TABLE stock_categories (
    category_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(40)  NOT NULL,
    UNIQUE KEY uq_stock_categories_name (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- One row per stocked product. Toner rows belong to a printer and a colour; other products to a category.
CREATE TABLE stock_items (
    stock_id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    stock_type    ENUM('toner', 'other') NOT NULL,
    -- Toner: the model without its colour, e.g. 'Canon C-EXV 49'. Other: the product name, e.g. 'USB-C cable 1m'.
    item_name     VARCHAR(80)  NOT NULL,
    -- Toner only: asset name of the printer it fits, e.g. 'PKNP4226'.
    printer_asset VARCHAR(30)  NULL,
    toner_colour  ENUM('Black', 'Cyan', 'Magenta', 'Yellow') NULL,
    -- Other products only.
    category_id   INT UNSIGNED NULL,
    location_id   INT UNSIGNED NOT NULL,
    quantity      INT UNSIGNED NOT NULL DEFAULT 0,
    -- "Alert when below": at or under this count the item shows as Low stock; 0 = Out of stock.
    alert_below   INT UNSIGNED NOT NULL DEFAULT 0,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Adding the same item again adds to its quantity instead of a second row (same rule as the app).
    UNIQUE KEY uq_stock_toner (printer_asset, item_name, toner_colour),
    UNIQUE KEY uq_stock_other (category_id, item_name, location_id),
    KEY idx_stock_location (location_id),

    -- No ON UPDATE/ON DELETE action here: MySQL doesn't allow them on a column the CHECK below uses.
    -- The default (RESTRICT) still stops a category being deleted while products use it.
    CONSTRAINT fk_stock_category FOREIGN KEY (category_id) REFERENCES stock_categories (category_id),
    CONSTRAINT fk_stock_location FOREIGN KEY (location_id) REFERENCES locations (location_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,

    -- Toner needs a printer and colour and no category; other products need a category and no printer/colour.
    CONSTRAINT chk_stock_type CHECK (
        (stock_type = 'toner' AND printer_asset IS NOT NULL AND toner_colour IS NOT NULL AND category_id IS NULL)
        OR
        (stock_type = 'other' AND category_id IS NOT NULL AND printer_asset IS NULL AND toner_colour IS NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- History: every Add stock (and later, issuing or correcting stock), with who did it.
CREATE TABLE stock_movements (
    movement_id  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    stock_id     INT UNSIGNED NOT NULL,
    -- +4 when 4 are added, −1 when one is issued.
    change_qty   INT          NOT NULL,
    reason       ENUM('added', 'issued', 'adjusted') NOT NULL DEFAULT 'added',
    -- users.staff_id of the person who made the change, e.g. 'IT-0063'.
    staff_id     VARCHAR(20)  NULL,
    note         VARCHAR(200) NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY idx_movements_stock (stock_id, created_at),
    CONSTRAINT fk_movement_stock FOREIGN KEY (stock_id) REFERENCES stock_items (stock_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT chk_movement_change CHECK (change_qty <> 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ---------------------------------------------------------------------------------------------
-- Starting data (optional): categories, the IT Store location, and the sample stock from Figma 06.
-- ---------------------------------------------------------------------------------------------

INSERT INTO stock_categories (category_name) VALUES
    ('Accessories'), ('Cables'), ('Peripherals'), ('Spare parts'), ('Office supplies');

INSERT INTO locations (location_name)
SELECT 'IT Store' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE location_name = 'IT Store');

SET @it_store    = (SELECT location_id FROM locations WHERE location_name = 'IT Store' LIMIT 1);
SET @accessories = (SELECT category_id FROM stock_categories WHERE category_name = 'Accessories');

INSERT INTO stock_items (stock_type, item_name, printer_asset, toner_colour, category_id, location_id, quantity, alert_below) VALUES
    ('toner', 'Canon C-EXV 49', 'PKNP4226',    'Black',   NULL,         @it_store, 8,  2),
    ('toner', 'Canon C-EXV 49', 'PKNP4226',    'Cyan',    NULL,         @it_store, 2,  2),
    ('toner', 'Canon C-EXV 49', 'PKNP4226',    'Magenta', NULL,         @it_store, 0,  2),
    ('toner', 'HP 59A',         'MYPKNPR0007', 'Black',   NULL,         @it_store, 12, 3),
    ('other', 'USB-C cable 1m', NULL,          NULL,      @accessories, @it_store, 25, 5),
    ('other', 'Wireless mouse', NULL,          NULL,      @accessories, @it_store, 6,  2);


-- ---------------------------------------------------------------------------------------------
-- How the API saves "Add to stock" (06a toner example). Run both in one transaction.
-- ---------------------------------------------------------------------------------------------
-- INSERT INTO stock_items (stock_type, item_name, printer_asset, toner_colour, location_id, quantity, alert_below)
-- VALUES ('toner', ?, ?, ?, ?, ?, ?)
-- ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity), alert_below = VALUES(alert_below),
--                         stock_id = LAST_INSERT_ID(stock_id);
-- INSERT INTO stock_movements (stock_id, change_qty, reason, staff_id) VALUES (LAST_INSERT_ID(), ?, 'added', ?);

-- Stock screen list, with the level the pill shows:
-- SELECT s.*, c.category_name, l.location_name,
--        CASE WHEN s.quantity = 0 THEN 'out' WHEN s.quantity <= s.alert_below THEN 'low' ELSE 'ok' END AS level
-- FROM stock_items s
-- LEFT JOIN stock_categories c ON c.category_id = s.category_id
-- JOIN locations l ON l.location_id = s.location_id
-- ORDER BY s.stock_type DESC, s.item_name, s.toner_colour;

-- If the API's database account (setup.sql) will read and write stock, give it access:
-- GRANT SELECT                 ON peritrack.stock_categories TO 'peritrack_api'@'127.0.0.1';
-- GRANT SELECT, INSERT, UPDATE ON peritrack.stock_items      TO 'peritrack_api'@'127.0.0.1';
-- GRANT SELECT, INSERT         ON peritrack.stock_movements  TO 'peritrack_api'@'127.0.0.1';
-- GRANT SELECT                 ON peritrack.locations        TO 'peritrack_api'@'127.0.0.1';
