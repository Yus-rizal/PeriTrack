-- =====================================================================
--  PeriTrack (contohapp) - Database schema
--  Dialect : MySQL 8.0+ / MariaDB 10.6+
--  Source  : src/models/device.ts, staff.ts, session.ts
--
--  Tables
--    departments        13 company departments + badge code
--    users              staff / admin / intern accounts (login)
--    device_types       monitor, desktop, laptop, tablet, wyse, printer, docking, keyboard
--    operating_systems  OS dropdown list
--    locations          location dropdown list
--    devices            one row per tagged physical device
--    printer_details    printer-only fields (IP, MAC, admin login)
--    device_assignments history of who had which device and when
--    device_audit_log   who added / edited / deleted a device
--  Views
--    v_device_category_counts  home grid: in use / spare / repair per type
--    v_device_detail           device + type + assignee + department
-- =====================================================================

DROP DATABASE IF EXISTS peritrack;
CREATE DATABASE peritrack CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE peritrack;

-- ---------------------------------------------------------------------
-- 1. Departments
-- ---------------------------------------------------------------------
CREATE TABLE departments (
    department_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(60)  NOT NULL UNIQUE,
    code            VARCHAR(4)   NOT NULL UNIQUE,        -- badge, e.g. 'LG'
    sort_order      SMALLINT     NOT NULL DEFAULT 0,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 2. Users (staff, admin, intern)
--    staff_id is the employee ID typed by the admin, e.g. 'FIN-0231'.
--    Passwords are stored as a hash (bcrypt/argon2) - never plain text.
-- ---------------------------------------------------------------------
CREATE TABLE users (
    staff_id        VARCHAR(20)  NOT NULL PRIMARY KEY,
    full_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NULL,                   -- NULL until the user sets a password
    position        VARCHAR(100) NOT NULL DEFAULT 'Staff',
    department_id   INT UNSIGNED NOT NULL,
    floor           VARCHAR(30)  NULL,                   -- 'Floor 3', 'Block A'
    role            ENUM('staff','admin','intern') NOT NULL DEFAULT 'staff',
    status          ENUM('active','on-leave','offboarded') NOT NULL DEFAULT 'active',
    joined_date     DATE         NOT NULL,
    profile_image   VARCHAR(255) NULL,
    last_seen_at    DATETIME     NULL,                   -- drives the "online" dot
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_staff_id_no_space CHECK (staff_id NOT LIKE '% %'),
    CONSTRAINT fk_users_department FOREIGN KEY (department_id)
        REFERENCES departments (department_id) ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_users_department ON users (department_id);
CREATE INDEX idx_users_name       ON users (full_name);

-- ---------------------------------------------------------------------
-- 3. Login sessions (replaces the in-memory session model)
-- ---------------------------------------------------------------------
CREATE TABLE user_sessions (
    session_id      CHAR(64)     NOT NULL PRIMARY KEY,   -- random token (store a hash of it)
    staff_id        VARCHAR(20)  NOT NULL,
    created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at      DATETIME     NOT NULL,
    revoked         BOOLEAN      NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_sessions_user FOREIGN KEY (staff_id)
        REFERENCES users (staff_id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. Device types (home grid categories)
-- ---------------------------------------------------------------------
CREATE TABLE device_types (
    type_id         VARCHAR(20)  NOT NULL PRIMARY KEY,   -- 'laptop'
    name            VARCHAR(40)  NOT NULL,               -- 'Laptop'
    plural          VARCHAR(40)  NOT NULL,               -- 'laptops'
    show_on_home    BOOLEAN      NOT NULL DEFAULT TRUE,  -- keyboard = FALSE
    sort_order      SMALLINT     NOT NULL DEFAULT 0
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. Lookup lists for the Edit Device form
-- ---------------------------------------------------------------------
CREATE TABLE operating_systems (
    os_id           SMALLINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(40)  NOT NULL UNIQUE,
    sort_order      SMALLINT     NOT NULL DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE locations (
    location_id     INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(80)  NOT NULL UNIQUE         -- 'Floor 3 Finance', 'IT Store', '117'
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. Devices
--    asset_name is the tag on the device, e.g. 'MYPKNLT0142' (printer name for printers).
--    A surrogate key (device_id) is used so the asset name can be renamed safely.
-- ---------------------------------------------------------------------
CREATE TABLE devices (
    device_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    asset_name      VARCHAR(30)  NOT NULL UNIQUE,
    type_id         VARCHAR(20)  NOT NULL,
    model           VARCHAR(100) NOT NULL,
    chip_label      VARCHAR(50)  NULL,                   -- '27" 4K Monitor'
    status          ENUM('spare','in-use','faulty') NOT NULL DEFAULT 'spare',
    serial_number   VARCHAR(50)  NOT NULL,
    location_id     INT UNSIGNED NULL,
    department_id   INT UNSIGNED NULL,                   -- owning department
    assignee_id     VARCHAR(20)  NULL,                   -- NULL = spare / shared
    assigned_since  DATE         NULL,
    asset_number    VARCHAR(30)  NULL,                   -- finance no., '3000002178-48'
    purchase_date   DATE         NULL,
    os_id           SMALLINT UNSIGNED NULL,
    remarks         VARCHAR(200) NULL,                   -- REMARKS_MAX = 200
    image_url       VARCHAR(255) NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT chk_asset_name_upper CHECK (asset_name = UPPER(asset_name)),
    CONSTRAINT fk_devices_type       FOREIGN KEY (type_id)       REFERENCES device_types (type_id) ON UPDATE CASCADE,
    CONSTRAINT fk_devices_location   FOREIGN KEY (location_id)   REFERENCES locations (location_id) ON DELETE SET NULL,
    CONSTRAINT fk_devices_department FOREIGN KEY (department_id) REFERENCES departments (department_id) ON DELETE SET NULL,
    CONSTRAINT fk_devices_assignee   FOREIGN KEY (assignee_id)   REFERENCES users (staff_id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_devices_os         FOREIGN KEY (os_id)         REFERENCES operating_systems (os_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_devices_type_status ON devices (type_id, status);
CREATE INDEX idx_devices_assignee    ON devices (assignee_id);
CREATE UNIQUE INDEX uq_devices_serial ON devices (serial_number);

-- Business rule from clean(): a non-printer with nobody on it cannot be 'in-use'.
DELIMITER //
CREATE TRIGGER trg_devices_bi BEFORE INSERT ON devices FOR EACH ROW
BEGIN
    SET NEW.asset_name = UPPER(TRIM(NEW.asset_name));
    IF NEW.type_id <> 'printer' AND NEW.assignee_id IS NULL AND NEW.status = 'in-use' THEN
        SET NEW.status = 'spare';
    END IF;
END//
CREATE TRIGGER trg_devices_bu BEFORE UPDATE ON devices FOR EACH ROW
BEGIN
    SET NEW.asset_name = UPPER(TRIM(NEW.asset_name));
    IF NEW.type_id <> 'printer' AND NEW.assignee_id IS NULL AND NEW.status = 'in-use' THEN
        SET NEW.status = 'spare';
    END IF;
END//
DELIMITER ;

-- ---------------------------------------------------------------------
-- 7. Printer details (1:1 with devices where type_id = 'printer')
--    The admin password is stored encrypted (AES), not plain text.
-- ---------------------------------------------------------------------
CREATE TABLE printer_details (
    device_id       INT UNSIGNED NOT NULL PRIMARY KEY,
    ip_address      VARCHAR(15)  NULL,                   -- IPv4, '10.117.160.12'
    mac_address     CHAR(17)     NULL UNIQUE,            -- '34:9F:7B:D3:AB:5E'
    admin_username  VARCHAR(50)  NULL,
    admin_password  VARBINARY(255) NULL,                 -- AES_ENCRYPT(pwd, key)
    CONSTRAINT chk_printer_ip  CHECK (ip_address  IS NULL OR ip_address  REGEXP '^([0-9]{1,3}\\.){3}[0-9]{1,3}$'),
    CONSTRAINT chk_printer_mac CHECK (mac_address IS NULL OR mac_address REGEXP '^[0-9A-F]{2}(:[0-9A-F]{2}){5}$'),
    CONSTRAINT fk_printer_device FOREIGN KEY (device_id)
        REFERENCES devices (device_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 8. Assignment history
-- ---------------------------------------------------------------------
CREATE TABLE device_assignments (
    assignment_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    device_id       INT UNSIGNED NOT NULL,
    staff_id        VARCHAR(20)  NOT NULL,
    assigned_by     VARCHAR(20)  NULL,                   -- admin who did it
    assigned_at     DATE         NOT NULL,
    returned_at     DATE         NULL,                   -- NULL = still holding it
    note            VARCHAR(200) NULL,
    CONSTRAINT fk_assign_device FOREIGN KEY (device_id)   REFERENCES devices (device_id) ON DELETE CASCADE,
    CONSTRAINT fk_assign_staff  FOREIGN KEY (staff_id)    REFERENCES users (staff_id) ON UPDATE CASCADE,
    CONSTRAINT fk_assign_by     FOREIGN KEY (assigned_by) REFERENCES users (staff_id) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE INDEX idx_assign_device ON device_assignments (device_id, returned_at);

-- ---------------------------------------------------------------------
-- 9. Audit log (add / edit / delete / status change / scan)
-- ---------------------------------------------------------------------
CREATE TABLE device_audit_log (
    log_id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    device_id       INT UNSIGNED NULL,
    asset_name      VARCHAR(30)  NOT NULL,               -- kept even after delete
    action          ENUM('add','edit','delete','status','assign','scan') NOT NULL,
    done_by         VARCHAR(20)  NULL,
    details         JSON         NULL,                   -- old/new values
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_device FOREIGN KEY (device_id) REFERENCES devices (device_id) ON DELETE SET NULL,
    CONSTRAINT fk_audit_user   FOREIGN KEY (done_by)   REFERENCES users (staff_id) ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB;

-- =====================================================================
--  VIEWS
-- =====================================================================

-- Home grid cards: "12 laptops in use · 3 spare · 1 repair"
CREATE VIEW v_device_category_counts AS
SELECT  t.type_id,
        t.name,
        t.plural,
        SUM(d.status = 'in-use') AS in_use,
        SUM(d.status = 'spare')  AS spare,
        SUM(d.status = 'faulty') AS repair,
        COUNT(d.device_id)       AS total
FROM    device_types t
LEFT JOIN devices d ON d.type_id = t.type_id
WHERE   t.show_on_home = TRUE
GROUP BY t.type_id, t.name, t.plural, t.sort_order
ORDER BY t.sort_order;

-- Device Detail screen
CREATE VIEW v_device_detail AS
SELECT  d.device_id,
        d.asset_name,
        t.name            AS device_type,
        d.model,
        d.chip_label,
        d.status,
        d.serial_number,
        l.name            AS location,
        dep.name          AS department,
        d.asset_number,
        d.purchase_date,
        os.name           AS operating_system,
        d.remarks,a
        d.image_url,
        d.assigned_since,
        u.staff_id        AS assignee_id,
        u.full_name       AS assignee_name,
        u.position        AS assignee_position,
        p.ip_address,
        p.mac_address,
        p.admin_username
FROM    devices d
JOIN    device_types t        ON t.type_id = d.type_id
LEFT JOIN locations l         ON l.location_id = d.location_id
LEFT JOIN departments dep     ON dep.department_id = d.department_id
LEFT JOIN operating_systems os ON os.os_id = d.os_id
LEFT JOIN users u             ON u.staff_id = d.assignee_id
LEFT JOIN printer_details p   ON p.device_id = d.device_id;

-- =====================================================================
--  SEED DATA (sample records from the app)
-- =====================================================================

INSERT INTO departments (name, code, sort_order) VALUES
('Logistic','LG',1), ('Purchasing','PC',2), ('Component','CM',3),
('Process Technology','PT',4), ('Management','MN',5), ('Account','AC',6),
('Core','CO',7), ('HR','HR',8), ('MIS','MIS',9), ('Safety','SF',10),
('NPI','NP',11), ('QA/QC','QM',12), ('EHS','EH',13);

INSERT INTO device_types (type_id, name, plural, show_on_home, sort_order) VALUES
('monitor','Monitor','monitors',TRUE,1),
('desktop','Desktop','desktops',TRUE,2),
('laptop','Laptop','laptops',TRUE,3),
('tablet','Tablet','tablets',TRUE,4),
('wyse','Wyse','Wyse terminals',TRUE,5),
('printer','Printer','printers',TRUE,6),
('docking','Docking','docks',TRUE,7),
('keyboard','Keyboard','keyboards',FALSE,8);

INSERT INTO operating_systems (name, sort_order) VALUES
('Windows 11',1), ('Windows 10',2), ('Windows 8 / 8.1',3), ('Windows 7',4),
('Windows Vista',5), ('Windows XP',6), ('iOS',7), ('None',8);

INSERT INTO locations (name) VALUES
('Block A Logistic'), ('Floor 1 Marketing'), ('Floor 1 Sales'), ('Floor 2 HR'),
('Floor 3 Finance'), ('Floor 4 IT'), ('IT Store'), ('117');

-- Users (password_hash left NULL; set via the app / an admin reset)
INSERT INTO users (staff_id, full_name, email, position, department_id, floor, role, status, joined_date) VALUES
('FIN-0231','Ethan Brooks','ethan.brooks@company.com','Finance Analyst',     (SELECT department_id FROM departments WHERE name='Account'),  'Floor 3','staff','active',  '2021-02-03'),
('LOG-0142','Lisa',        'lisa@company.com',        'Logistic Executive',  (SELECT department_id FROM departments WHERE name='Logistic'), 'Block A','staff','active',  '2023-01-12'),
('LOG-0118','Hafiz Rahman','hafiz.rahman@company.com','Logistic Assistant',  (SELECT department_id FROM departments WHERE name='Logistic'), 'Block A','staff','active',  '2022-06-06'),
('LOG-0127','Siti Aminah', 'siti.aminah@company.com', 'Warehouse Officer',   (SELECT department_id FROM departments WHERE name='Logistic'), 'Block A','staff','active',  '2023-09-19'),
('LOG-0133','Daniel Wong', 'daniel.wong@company.com', 'Logistic Coordinator',(SELECT department_id FROM departments WHERE name='Logistic'), 'Block A','staff','active',  '2024-01-02'),
('FIN-0174','Ahmad Faiz',  'ahmad.faiz@company.com',  'Accounts Executive',  (SELECT department_id FROM departments WHERE name='Account'),  'Floor 3','staff','active',  '2022-08-08'),
('HR-0045', 'Mei Ling',    'mei.ling@company.com',    'HR Officer',          (SELECT department_id FROM departments WHERE name='HR'),       'Floor 2','staff','active',  '2020-05-15'),
('IT-0063', 'Ravi Kumar',  'ravi.kumar@company.com',  'MIS',                 (SELECT department_id FROM departments WHERE name='MIS'),      'Floor 4','admin','active',  '2019-10-01'),
('MKT-0090','Nurul Izzah', 'nurul.izzah@company.com', 'Marketing Executive', (SELECT department_id FROM departments WHERE name='Component'),'Floor 1','staff','on-leave','2024-03-04'),
('SAL-0031','Jason Tan',   'jason.tan@company.com',   'Sales Executive',     (SELECT department_id FROM departments WHERE name='Core'),     'Floor 1','staff','active',  '2021-06-22');

-- Helper: location id by name
-- Devices
INSERT INTO devices (asset_name, type_id, model, chip_label, status, serial_number, location_id, assignee_id, assigned_since) VALUES
('MYPKNLTDB9M4M3','laptop','Lenovo ThinkPad T14','14" Laptop','in-use','PF-3Z8',(SELECT location_id FROM locations WHERE name='Block A Logistic'),'LOG-0142','2025-03-14'),
('MYPKNLT0118',   'laptop','Dell Latitude 5440', '14" Laptop','in-use','DL-5K1',(SELECT location_id FROM locations WHERE name='Floor 3 Finance'), 'FIN-0174','2025-01-06'),
('MYPKNLT0121',   'laptop','Lenovo ThinkPad T14','14" Laptop','in-use','PF-4A2',(SELECT location_id FROM locations WHERE name='Floor 2 HR'),      'HR-0045', '2025-02-20'),
('MYPKNLT0127',   'laptop','Dell Latitude 5440', '14" Laptop','in-use','DL-5K7',(SELECT location_id FROM locations WHERE name='Floor 4 IT'),      'IT-0063', '2024-12-02'),
('MYPKNLT0133',   'laptop','HP EliteBook 840',   '14" Laptop','in-use','HP-8C3',(SELECT location_id FROM locations WHERE name='Floor 1 Marketing'),'MKT-0090','2025-04-11'),
('MYPKNLT0139',   'laptop','Lenovo ThinkPad T14','14" Laptop','spare', 'PF-4B9',(SELECT location_id FROM locations WHERE name='IT Store'),        NULL,      '2025-05-01'),
('MYPKNLT0124',   'laptop','HP EliteBook 840',   '14" Laptop','in-use','HP-8A4',(SELECT location_id FROM locations WHERE name='Floor 1 Sales'),   'SAL-0031','2024-09-09'),
('MYPKNLT0142',   'laptop','Dell Latitude 5440', '14" Laptop','in-use','DL-5L2',(SELECT location_id FROM locations WHERE name='Floor 3 Finance'), 'FIN-0231','2025-03-14'),
('MYPKNMN0231',   'monitor','Dell UltraSharp 27"','27" 4K Monitor','in-use','CN-1F4',(SELECT location_id FROM locations WHERE name='Floor 3 Finance'),'FIN-0231','2025-03-14'),
('MYPKNMN0240',   'monitor','Dell P2422H',       '24" Monitor','spare', 'CN-2B7',(SELECT location_id FROM locations WHERE name='IT Store'),        NULL,      '2025-06-03'),
('MYPKNDT0031',   'desktop','Dell OptiPlex 7010','Desktop',    'in-use','DT-4K2',(SELECT location_id FROM locations WHERE name='Floor 2 HR'),      'HR-0045', '2025-03-14'),
('MYPKNTB0012',   'tablet','iPad 10th gen',      'Tablet',     'in-use','DMP-77',(SELECT location_id FROM locations WHERE name='Floor 1 Sales'),   'SAL-0031','2025-07-18'),
('MYPKNWY0058',   'wyse','Dell Wyse 5070',       'Thin client','in-use','WY-5C1',(SELECT location_id FROM locations WHERE name='Floor 4 IT'),      'IT-0063', '2025-03-14'),
('MYPKNPR0007',   'printer','HP LaserJet M404',  'Printer',    'faulty','VNB-3R',(SELECT location_id FROM locations WHERE name='Floor 3 Finance'), NULL,      '2025-03-14'),
('MYPKNDK0077',   'docking','Dell WD19S Dock',   'Docking station','in-use','WD-19S',(SELECT location_id FROM locations WHERE name='Floor 3 Finance'),'FIN-0231','2025-04-02'),
('MYPKNDK0081',   'docking','Dell WD19S Dock',   'Docking station','in-use','WD-19T',(SELECT location_id FROM locations WHERE name='Block A Logistic'),'LOG-0142','2025-03-14'),
('MYPKNTCHR022V3','keyboard','Logitech MX Keys', 'Keyboard',   'in-use','LGT-087',(SELECT location_id FROM locations WHERE name='Block A Logistic'),'LOG-0142','2025-03-14');

-- Monitor with full detail (Device Detail sample)
INSERT INTO devices (asset_name, type_id, model, chip_label, status, serial_number, location_id, department_id,
                     assignee_id, assigned_since, asset_number, purchase_date, os_id, remarks) VALUES
('MYPKNMN0188','monitor','Dell UltraSharp 27"','27" 4K Monitor','in-use','CN-0X9',
 (SELECT location_id FROM locations WHERE name='Block A Logistic'),
 (SELECT department_id FROM departments WHERE name='Logistic'),
 'LOG-0142','2025-03-14','3000002178-48','2014-09-28',
 (SELECT os_id FROM operating_systems WHERE name='Windows 11'),
 'Still in good condition');

-- Printer PKNP4226 (shared by HR, room 117)
INSERT INTO devices (asset_name, type_id, model, chip_label, status, serial_number, location_id, department_id, assigned_since) VALUES
('PKNP4226','printer','Canon iR-ADV C3830','Printer','in-use','2HX02608',
 (SELECT location_id FROM locations WHERE name='117'),
 (SELECT department_id FROM departments WHERE name='HR'),'2025-03-14');

-- Replace 'CHANGE_THIS_KEY' with your own secret key (keep it in the server config, not in code)
SET @aes_key = 'CHANGE_THIS_KEY';
INSERT INTO printer_details (device_id, ip_address, mac_address, admin_username, admin_password) VALUES
((SELECT device_id FROM devices WHERE asset_name='PKNP4226'),
 '10.117.160.12','34:9F:7B:D3:AB:5E','Administrator', AES_ENCRYPT('changeme', @aes_key)),
((SELECT device_id FROM devices WHERE asset_name='MYPKNPR0007'), NULL, NULL, NULL, NULL);

-- Current assignments into history
INSERT INTO device_assignments (device_id, staff_id, assigned_by, assigned_at)
SELECT device_id, assignee_id, 'IT-0063', assigned_since
FROM   devices
WHERE  assignee_id IS NOT NULL;

-- =====================================================================
--  USEFUL QUERIES (examples for the app's screens)
-- =====================================================================

-- Home grid
-- SELECT * FROM v_device_category_counts;

-- Device list for one type (e.g. Laptop Users screen)
-- SELECT asset_name, model, status, assignee_name, location
-- FROM v_device_detail WHERE device_type = 'Laptop' ORDER BY asset_name;

-- Staff profile: devices held by one person
-- SELECT asset_name, device_type, model, status FROM v_device_detail WHERE assignee_id = 'LOG-0142';

-- Scan: look up a device by its asset tag
-- SELECT * FROM v_device_detail WHERE asset_name = 'MYPKNTCHR022V3';

-- Departments with staff count (Add user / Edit Device dropdown)
-- SELECT d.name, d.code, COUNT(u.staff_id) AS staff_count
-- FROM departments d LEFT JOIN users u ON u.department_id = d.department_id
-- GROUP BY d.department_id ORDER BY d.sort_order;

-- Reveal a printer password (admin only)
-- SELECT CAST(AES_DECRYPT(admin_password, @aes_key) AS CHAR) FROM printer_details WHERE device_id = ?;

-- Change device status
-- UPDATE devices SET status = 'faulty' WHERE asset_name = 'MYPKNLT0139';
