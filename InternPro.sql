-- phpMyAdmin SQL Dump
-- version 4.9.7
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Dec 11, 2026 at 04:13 PM
-- Server version: 10.3.29-MariaDB
-- PHP Version: 7.4.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET AUTOCOMMIT = 0;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `InternPro`
--

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `department_id` int(10) UNSIGNED NOT NULL,
  `department_name` varchar(40) NOT NULL,
  `code` varchar(4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`department_id`, `department_name`, `code`) VALUES
(1, 'Component', 'COMP'),
(2, 'Core', 'CORE'),
(3, 'Production', 'PROD'),
(4, 'Engineering', 'ENG'),
(5, 'Technical Service', 'TS'),
(6, 'Process Technology', 'PT'),
(7, 'Process Management', 'PM'),
(8, 'Project Management', 'PJM'),
(9, 'Quality Management', 'QM'),
(10, 'QSE', 'QSE'),
(11, 'EHS', 'EHS'),
(12, 'Logistic', 'LOG'),
(13, 'Purchasing', 'PUR'),
(14, 'Account', 'ACC'),
(15, 'Human Resource', 'HR'),
(16, 'MIS', 'MIS'),
(17, 'Management', 'MGMT'),
(18, 'PIE', 'PIE'),
(19, 'ME WIROB', 'MEW'),
(20, 'Not assigned', 'NA');

-- --------------------------------------------------------

--
-- Table structure for table `devices`
--

CREATE TABLE `devices` (
  `device_id` int(10) UNSIGNED NOT NULL,
  `asset_name` varchar(30) NOT NULL,
  `type_id` varchar(20) NOT NULL,
  `model` varchar(100) NOT NULL,
  `chip_label` varchar(50) DEFAULT NULL,
  `status` enum('Disposed', 'Faulty', 'In Use', 'Pending disposal','Requested not to change','Spare', 'Spare no policy') NOT NULL,
  `serial_number` varchar(50) NOT NULL,
  `location_name` varchar(4) NOT NULL,
  `department_id` int(10) UNSIGNED DEFAULT NULL,
  `assignee_id` varchar(20) DEFAULT NULL,
  `assigned_since` date DEFAULT NULL,
  `asset_number` varchar(30) DEFAULT NULL,
  `purchase_date` date DEFAULT NULL,
  `os_name` varchar(50) DEFAULT NULL,
  `remarks` varchar(200) DEFAULT NULL,
  `image_url` varchar(255) DEFAULT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `device_assignments`
--

CREATE TABLE `device_assignments` (
  `assignment_id` int(10) UNSIGNED NOT NULL,
  `device_id` int(10) UNSIGNED NOT NULL,
  `staff_id` varchar(20) NOT NULL,
  `assigned_by` varchar(20) DEFAULT NULL,
  `assigned_at` date NOT NULL,
  `returned_at` date DEFAULT NULL,
  `note` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- --------------------------------------------------------

--
-- Table structure for table `device_audit_log`
--

CREATE TABLE `device_audit_log` (
  `log_id` bigint(20) UNSIGNED NOT NULL,
  `device_id` int(10) UNSIGNED DEFAULT NULL,
  `asset_name` varchar(30) NOT NULL,
  `action` enum('add','edit','delete','status','assign','scan') NOT NULL,
  `done_by` varchar(20) DEFAULT NULL,
  `details` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- --------------------------------------------------------

--
-- Table structure for table `device_types`
--

CREATE TABLE `device_types` (
  `type_id` varchar(20) NOT NULL,
  `name` varchar(40) NOT NULL,
  `plural` varchar(40) NOT NULL,
  `show_on_home` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` smallint(6) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- --------------------------------------------------------

--
-- Table structure for table `printer_details`
--

CREATE TABLE `printer_details` (
  `device_id` int(10) UNSIGNED NOT NULL,
  `Location` varchar(50) NOT NULL,
  `department_id` int(10) UNSIGNED NOT NULL,
  `ip_address` varchar(15) DEFAULT NULL,
  `mac_address` char(17) DEFAULT NULL,
  `admin_username` varchar(50) DEFAULT NULL,
  `admin_password` varbinary(255) DEFAULT NULL,
  ` Remark` varchar(50) NOT NULL
) ;

-- --------------------------------------------------------

--
-- Table structure for table `stock_items`
--

CREATE TABLE `stock_items` (
  `stock_id` int(10) UNSIGNED NOT NULL,
  `stock_type` enum('toner','other') NOT NULL,
  `model` varchar(50) NOT NULL,
  `item_name` varchar(80) NOT NULL,
  `toner_colour` enum('Black','Cyan','Magenta','Yellow') DEFAULT NULL,
  `supply` varchar(50) NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `alert_below` int(10) UNSIGNED NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `staff_id` varchar(20) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `department_id` int(10) UNSIGNED NOT NULL,
  `position` varchar(100) DEFAULT NULL,
  `role` enum('staff','admin','intern') NOT NULL DEFAULT 'staff',
  `status` enum('Active','Resign','Lay off','End of cotract','Retired','Terminated','Death') NOT NULL DEFAULT 'Active',
  `joined_date` date NOT NULL
) ;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`staff_id`, `full_name`, `password_hash`, `department_id`, `position`, `role`, `status`, `joined_date`) VALUES
('P0590', 'NORAZIAH BINTI ABDUL RAHMAN', NULL, 12, 'ASSISTANT SUPERVISOR', 'staff', 'Active', '2001-01-23'),
('P2805', 'NURUL ASMIDA BINTI ABD RAHAMAN', NULL, 9, 'TECHNICIAN', 'staff', 'Active', '2005-02-02'),
('P4109', 'NORUL KATINI BINTI ABDUL WAHAB', NULL, 6, 'UTILITY', 'staff', 'Active', '2006-12-18'),
('P4122', 'CHAIRIL ANWAR BIN SAABAR', NULL, 2, 'MATERIAL HANDLER', 'staff', 'Active', '2006-12-30'),
('P4125', 'KHAIRIAH BINTI ABD GHANI', NULL, 1, 'UTILITY', 'staff', 'Active', '2007-01-03'),
('P4178', 'MOHD BADRUL HISHAM BIN SHAHIRIL WIDAA', NULL, 4, 'TECHNICIAN', 'staff', 'Active', '2007-02-12'),
('P4220', 'SHEIKH AHMAD SUFRI BIN SHIKH NORDIN', NULL, 4, 'JUNIOR TECHNICIAN', 'staff', 'Active', '2007-02-21'),
('P5026', 'KHAIRUL AZWAN BIN MOHD SALEHHUDIN', NULL, 5, 'SENIOR TECHNICIAN', 'staff', 'Active', '2010-05-25'),
('P5588', 'SRI NOOR SYAHIRAH BINTI RUSLAN', NULL, 1, 'HEAD OPERATOR', 'staff', 'Active', '2011-06-20'),
('P5975', 'NUR ZARISH SHARMIN BINTI HISHAM', NULL, 9, 'QA LEADER', 'staff', 'Active', '2013-01-10'),
('P5988', 'MUHAMMAD SHAHRILNAIM BIN KAMARUNZAMAN', NULL, 1, 'SUPERVISOR', 'staff', 'Active', '2013-01-21'),
('P6620', 'NURUL AFIFAH BINTI SHARI', NULL, 1, 'OPERATOR', 'staff', 'Active', '2014-08-26'),
('P6631', 'MUHAMMAD HAIRI BIN MOHAMAD AZAHAR', NULL, 2, 'MACHINE SPECIALIST', 'staff', 'Active', '2014-08-28'),
('P6659', 'ZAINAL AZRI BIN ZAINOL ABIDIN', NULL, 4, 'TECHNICIAN', 'staff', 'Active', '2014-09-30'),
('P6660', 'NUR ASMIEDA BINTI MD ASLAH', NULL, 9, 'ASSISTANT EXECUTIVE', 'staff', 'Active', '2014-10-01'),
('P6758', 'MUHAMAD IZZAT BIN HASLAN', NULL, 9, 'ENGINEER', 'staff', 'Active', '2015-02-24'),
('P6780', 'MOHD BURHANUDDIN BIN MAT YASIN', NULL, 2, 'MATERIAL HANDLER', 'staff', 'Active', '2015-07-31'),
('P6854', 'MUHAMMAD SAFWAN BIN OTHMAN', NULL, 9, 'TECHNICIAN', 'staff', 'Active', '2016-03-21'),
('P6876', 'AININA SYAFIQAH BINTI MOHD HANAFFI', NULL, 9, 'QC INSPECTOR', 'staff', 'Active', '2016-04-11'),
('P6910', 'ROSS SHAFIQAH BINTI JAMALUDIN', NULL, 9, 'ASSISTANT ENGINEER', 'staff', 'Active', '2016-05-30'),
('P6989', 'MUHAMMAD SHAKIR BIN MOHAMAD FODZI', NULL, 9, 'IQC INSPECTOR', 'staff', 'Active', '2016-08-15'),
('P7079', 'NUR ALIA SALSABILA BINTI BADRISAH', NULL, 1, 'HEAD OPERATOR', 'staff', 'Active', '2016-11-14'),
('P7263', 'AIN NUR ATIQAH BINTI ABDULL LATIF', NULL, 1, 'HEAD OPERATOR', 'staff', 'Active', '2017-05-02'),
('P7308', 'MUHAMMAD LUQMAN BIN MOHD RADZI', NULL, 2, 'SUPERVISOR', 'staff', 'Active', '2017-06-13'),
('P7315', 'AMIR FAUZAN BIN NORAWI', NULL, 6, 'TECHNICIAN', 'staff', 'Active', '2017-06-19'),
('P7316', 'AMIR IMRAN BIN AZHAR', NULL, 2, 'MACHINE SPECIALIST', 'staff', 'Terminated', '2017-07-03'),
('P7387', 'SURIATI AKMA BINTI SOKRI', NULL, 1, 'SR. SUPERVISOR', 'staff', 'Active', '2017-08-01'),
('P7473', 'MOHAMAD FARHAN BIN JEFRIDIN', NULL, 9, 'IQC INSPECTOR', 'staff', 'Active', '2017-10-11'),
('P7477', 'NUR FAIERAH BINTI ZAKARIA', NULL, 1, 'OPERATOR', 'staff', 'Active', '2017-10-16'),
('P7536', 'NUR HIDAYAH BINTI AMRAN', NULL, 1, 'SUPERVISOR', 'staff', 'Active', '2017-12-06'),
('P7621', 'SHAHRULNIZAM BIN MOHD SIDEK', NULL, 1, 'SENIOR MATERIAL HANDLER', 'staff', 'Active', '2018-03-26'),
('P7798', 'NUR \'AIN ZAFIRAH BINTI AHMAD ZAKI', NULL, 5, 'SPARE PART TECHNICIAN', 'staff', 'Active', '2019-01-28'),
('P7903', 'NUR UMAIRAH BINTI MOHAMAD NOR', NULL, 2, 'SUPERVISOR', 'staff', 'Active', '2019-07-10'),
('P8062', 'NUR ATIYAH BINTI MOHD SAYUTI', NULL, 9, 'QUALITY INSPECTOR', 'staff', 'Active', '2020-07-08'),
('P8064', 'NUR HANISAH BINTI SIRU', NULL, 1, 'EXECUTIVE', 'staff', 'Active', '2020-07-08'),
('P8089', 'ZHAFRAN AIMAN BIN ZAHARI', NULL, 9, 'SENIOR TECHNICIAN', 'staff', 'Active', '2020-07-22'),
('P8139', 'MOHD FIKRY IDHAM BIN HASHIM', NULL, 5, 'TECHNICIAN', 'staff', 'Active', '2020-08-04'),
('P8188', 'KHAIRUL BIN IDRIS', NULL, 1, 'ACT HO', 'staff', 'Active', '2020-08-20'),
('P8200', 'FAKHRULLAH AL HAKAM BIN ZUKE ABDUL SUKOR', NULL, 12, 'STOREHAND', 'staff', 'Active', '2020-08-20'),
('P8242', 'AHMAD SHAKIR BIN AHMAD NOR', NULL, 5, 'TECHNICIAN', 'staff', 'Active', '2020-08-26'),
('P8271', 'AHMAD ZUHAIRI BIN RAMLY', NULL, 9, 'TECHNICIAN', 'staff', 'Resign', '2020-09-07'),
('P8333', 'NURUL NADZIRAH BINTI AZOHA', NULL, 9, 'QA INSPECTOR', 'staff', 'Active', '2020-09-24'),
('P8448', 'AMIR HUSAINI BIN HASNI', NULL, 4, 'TECHNICIAN', 'staff', 'Active', '2020-10-15'),
('P8449', 'NURUL BASIRAH BINTI MOKHTAR', NULL, 2, 'UTILITY', 'staff', 'Active', '2020-10-15'),
('P8452', 'MOHAMMAD NUR AIMAN BIN ABDULLAH ZAWAWI', NULL, 6, 'MACHINE SPECIALIST', 'staff', 'Active', '2020-10-15'),
('P8469', 'NURULATIKAH BINTI ABDUL GHANI', NULL, 9, 'IPQC INSPECTOR', 'staff', 'Active', '2020-10-22'),
('P8581', 'MUHAMMAD DZULRUSHDI BIN MOHD DZULKIFRI', NULL, 4, 'PROCESS ENGINEER', 'staff', 'Active', '2020-12-01'),
('P8641', 'SAFINAH BINTI MOHD SALLEH', NULL, 1, 'OPERATOR', 'staff', 'Active', '2021-01-14'),
('P8695', 'NUR SHAZRINA BINTI AHMAD SABRI', NULL, 2, 'TRAINER', 'staff', 'Active', '2021-03-01'),
('P8777', 'SYED HABIBULLAH BIN SYED SAHARUDDIN', NULL, 2, 'MACHINE SPECIALIST', 'staff', 'Active', '2021-09-07'),
('P8968', 'MUHAMMAD NUR ADHAM BIN MOHD RIDZA', NULL, 6, 'TECHNICIAN', 'staff', 'Active', '2021-11-02'),
('P8979', 'NURBASYIRAH BINTI MOHD BASRI', NULL, 1, 'SUPERVISOR', 'staff', 'Active', '2021-11-02'),
('P9015', 'MOHD AMIRUL TAUFIQ BIN TALIB', NULL, 11, 'TECHNICIAN', 'staff', 'Active', '2021-11-22'),
('P9203', 'NUR SHAFIQAH BINTI ZAIDI', NULL, 5, 'SPARE PART TECHNICIAN', 'staff', 'Active', '2022-03-09'),
('P9279', 'MUHAMMAD SYAZWAN BIN HASHINOOR', NULL, 12, 'STOREHAND', 'staff', 'Active', '2022-05-09'),
('P9280', 'MUHAMMAD SAFWAN BIN SHAHARUDIN', NULL, 12, 'FINISHED GOODS OFFICER', 'staff', 'Active', '2022-05-09'),
('P9306', 'MOHAMAD AIDIL AZHAR BIN MOHD AKIL', NULL, 12, 'STOREHAND', 'staff', 'Active', '2022-06-07'),
('P9382', 'RAFIDAUS BIN ROZMAN', NULL, 4, 'OPERATOR', 'staff', 'Active', '2022-07-12'),
('P9384', 'AMIRUL ZIYAD BIN RAMLI', NULL, 2, 'OPERATOR', 'staff', 'Active', '2022-07-12'),
('P9420', 'SYED SYAHRUL AIZUDDIN BIN SYED BAKRI', NULL, 12, 'STOREHAND', 'staff', 'Active', '2024-03-29'),
('P9424', 'AHMAD FARHAN SYAMIN BIN AHMAD NAZREE', NULL, 4, 'ASSISTANT ENGINEER', 'staff', 'Active', '2024-04-22'),
('P9429', 'FAKHRUL BIN MOHAMAD KHAIRUDDIN', NULL, 2, 'MACHINE SPECIALIST', 'staff', 'Active', '2024-04-22'),
('P9444', 'ZARUL MOHD NIDZAM BIN ISMAIL', NULL, 4, 'PROCESS TECHNICIAN', 'staff', 'Resign', '2024-04-24'),
('P9469', 'AHMAD SYAHMI BIN BADRULHISHAM', NULL, 12, 'STOREHAND', 'staff', 'Active', '2024-08-26'),
('P9496', 'MOHAMAD TAJUL ASHRAF ROSLIZAM', NULL, 12, 'STOREHAND', 'staff', 'Active', '2025-06-30'),
('P9512', 'NOR AMIRAH BINTI NOR AZMI', NULL, 9, 'IQC INSPECTOR', 'staff', 'Active', '2025-10-27'),
('P9515', 'NURULATHIRAH BINTI SAMSUDDIN', NULL, 4, 'UTILITY', 'staff', 'Active', '2025-11-05'),
('P9523', 'MOHD EKHWAN FIRDAUS BIN ABDU ROZILAN', NULL, 12, 'STOREHAND', 'staff', 'Active', '2026-06-08'),
('P9526', 'MUHAMAD ALIF AFIFI BIN ZAINUDI', NULL, 6, 'ENGINEER', 'staff', 'Active', '2026-06-22'),
('S0037', 'AMIZA BINTI OMAR', NULL, 14, 'SENIOR EXECUTIVE', 'staff', 'Active', '1997-08-04'),
('S0041', 'MUHAMAD HANAFI BIN SARO', NULL, 12, 'EXECUTIVE', 'staff', 'Active', '1998-04-18'),
('S0085', 'MOHD ARIF BIN ZAKARIA', NULL, 17, 'GENERAL MANAGER', 'staff', 'Active', '1998-07-01'),
('S0101', 'NURLIDA BINTI YUSOF', NULL, 12, 'SENIOR EXECUTIVE', 'staff', 'Active', '2003-07-21'),
('S0111', 'MOHD YAZID BIN SARIFF', NULL, 17, 'PROJECT MANAGER', 'staff', 'Active', '2004-03-05'),
('S0130', 'MUHAMMAD AMRI BIN ABDUL MAJID', NULL, 6, 'ASSISTANT ENGINEER', 'staff', 'Active', '2005-03-01'),
('S0153', 'LUANG FUEI MIN', NULL, 13, 'MANAGER', 'staff', 'Active', '2005-11-07'),
('S0156', 'MOHAMAD RAZIZ BIN KAMARUDDIN', NULL, 5, 'ENGINEER', 'staff', 'Active', '2005-12-21'),
('S0168', 'SARINA BINTI IBRAHIM', NULL, 6, 'ASSISTANT ENGINEER', 'staff', 'Active', '2006-03-07'),
('S0186', 'NORLIDAHANA BINTI ABDUL HIDAYAH', NULL, 5, 'ASSISTANT ENGINEER', 'staff', 'Active', '2006-05-09'),
('S0246', 'AYOB BIN UMAR', NULL, 4, 'TECHNICIAN', 'staff', 'Active', '2008-09-08'),
('S0259', 'SHARIZAM BIN MOHAMMAD YUNUS', NULL, 4, 'MANAGER', 'staff', 'Active', '2009-07-06'),
('S0267', 'CHONG SIEW CHI', NULL, 17, 'DIRECTOR OF FINANCE', 'staff', 'Active', '2009-09-14'),
('S0270', 'HAZHARUDIN BIN HAZMI', NULL, 5, 'SENIOR ENGINEER', 'staff', 'Active', '2009-10-05'),
('S0331', 'KHAIRUL ADLAN BIN ABDUL MANAN', NULL, 6, 'SENIOR ENGINEER', 'staff', 'Active', '2011-01-31'),
('S0345', 'RUZAIMI BIN ZAINON', NULL, 6, 'MECHANICAL DESIGN ENGINEER', 'staff', 'Active', '2011-08-15'),
('S0348', 'SYED MUHAMMAD UQBAH BIN SYED AL YAHYA', NULL, 4, 'TECHNICIAN', 'staff', 'Active', '2011-09-05'),
('S0357', 'NORHIDAYATUL AKMAL BINTI NORDIN', NULL, 13, 'EXECUTIVE', 'staff', 'Active', '2012-05-14'),
('S0368', 'AZMAN BIN HASHIM', NULL, 5, 'ASSISTANT ENGINEER', 'staff', 'Active', '2012-10-08'),
('S0375', 'SHEIKH AHMAD NORCAMARUL RAEIKHWAN BIN SH NORHASMADI', NULL, 5, 'ENGINEER', 'staff', 'Active', '2013-03-21'),
('S0378', 'HERVINA BINTI ZAMRI', NULL, 6, 'TECHNICIAN', 'staff', 'Active', '2013-07-29'),
('S0391', 'MUHAMAD NAIM BIN ABD. RAHIM', NULL, 15, 'DRIVER CUM CLERK', 'staff', 'Active', '2014-01-01'),
('S0395', 'INTAN DURANI BINTI AZAHAR', NULL, 9, 'ASSISTANT MANAGER', 'staff', 'Active', '2014-04-07'),
('S0398', 'HASAHILMI BIN HASSAN', NULL, 5, '2ND CHARGEMAN', 'staff', 'Active', '2014-05-12'),
('S0403', 'MOHD FAQRULLAH BIN HASHIM', NULL, 6, 'SENIOR TECHNICIAN', 'staff', 'Active', '2014-07-08'),
('S0408', 'AZROLHASSAN BIN AHMAD', NULL, 6, 'NPI ENGINEER', 'staff', 'Active', '2014-11-03'),
('S0410', 'WAN NUR HIDAYU BINTI WAN ZAKI', NULL, 11, 'ASSISTANT MANAGER', 'staff', 'Active', '2014-12-17'),
('S0415', 'NURULJANNAH BINTI ABDUL HARIS @ HAFIDZ', NULL, 4, 'SENIOR ENGINEER', 'staff', 'Active', '2015-02-25'),
('S0416', 'MUHAMMAD ARIF AZALI BIN ABU BAKAR', NULL, 5, 'TECHNICIAN', 'staff', 'Active', '2015-05-11'),
('S0421', 'KHAIRUL SYAFIQ BIN ZAINAL ABIDIN', NULL, 11, 'SAFETY SUPERVISOR', 'staff', 'Active', '2015-07-01'),
('S0435', 'AHMAD FAHIM BIN MUSTAFA', NULL, 6, 'ENGINEER', 'staff', 'Resign', '2016-04-21'),
('S0436', 'ZAINUDIN BIN AWANG', NULL, 6, 'SENIOR ENGINEER', 'staff', 'Active', '2016-06-01'),
('S0444', 'MOHD AZRAF BIN MOHD RAZIF', NULL, 6, 'ENGINEER', 'staff', 'Active', '2016-12-05'),
('S0448', 'MOHAMMAD NUR ARIF BIN MOHAMMAD NIZAM', NULL, 4, 'ENGINEER', 'staff', 'Active', '2017-04-05'),
('S0451', 'ROHAIZA BINTI JUFRI', NULL, 13, 'EXECUTIVE', 'staff', 'Active', '2017-09-06'),
('S0452', 'MUHAMMAD ZULFIRDAUS BIN ZULKAFLE', NULL, 9, 'FA ENGINEER', 'staff', 'Active', '2018-02-12'),
('S0458', 'NUR ADIBA FAZRIN BINTI ZAIRIASDI', NULL, 12, 'PLANNING EXECUTIVE', 'staff', 'Active', '2018-07-02'),
('S0459', 'NUR ELORA SOFEA BINTI ZURAIMAN', NULL, 4, 'PROCESS ENGINEER', 'staff', 'Active', '2018-07-06'),
('S0466', 'JAFRIDDIN BIN MOHAMAD', NULL, 15, 'HEAD OF SECURITY GUARD', 'staff', 'Active', '2019-04-05'),
('S0467', 'SITI FATIMAH AZ-ZAHRA BINTI MOHAMMAD NAHARUDDIN', NULL, 2, 'SUPERVISOR', 'staff', 'Active', '2019-04-04'),
('S0468', 'ZAIDI LOKMAN BIN AWANG', NULL, 5, 'ELECTRICAL ENGINEER', 'staff', 'Active', '2019-05-27'),
('S0469', 'MOHD FAHMINAIM BIN HASHIM', NULL, 6, 'ELECTRICAL ENGINEER', 'staff', 'Active', '2019-05-27'),
('S0470', 'AHMAD ADIFAHMI BIN JAAFAR', NULL, 5, 'ELECTRICAL ENGINEER', 'staff', 'Active', '2020-01-21'),
('S0471', 'MUHAMMAD AMIRUL ASYRAF BIN MOHD GHANI', NULL, 9, 'SENIOR ENGINEER', 'staff', 'Active', '2020-02-21'),
('S0472', 'MUHAMMAD AMIRUL ASYRAFF BIN SAKRI', NULL, 6, 'MECHANICAL DESIGN ENGINEER', 'staff', 'Active', '2020-03-09'),
('S0474', 'KHAIRUNNISA BINTI ALIAS', NULL, 12, 'LOGISTICS SENIOR EXECUTIVE', 'staff', 'Active', '2020-05-21'),
('S0476', 'BALIA HARUN BIN MOHAMAD LUDIN', NULL, 2, 'SUPERVISOR', 'staff', 'Active', '2020-06-25'),
('S0485', 'NURUL FATHIHAH BINTI ABU BAKAR', NULL, 4, 'PROCESS ENGINEER', 'staff', 'Active', '2021-02-22'),
('S0489', 'AHMAD KARMANI BIN IBRAHIM @ RAHIM', NULL, 5, 'ASSISTANT MANAGER (HOD)', 'staff', 'Active', '2021-05-17'),
('S0491', 'NURULHAIZA BINTI RAZALI', NULL, 15, 'HR EXECUTIVE', 'staff', 'Active', '2021-07-01'),
('S0492', 'NORSURIATI BINTI JUFRI', NULL, 15, 'HR OFFICER', 'staff', 'Active', '2021-08-26'),
('S0495', 'BADRUL HIJAZ BIN ABD KHALID', NULL, 5, 'CHARGEMAN A4', 'staff', 'Active', '2021-12-14'),
('S0499', 'NUR ALIFFAH BINTI RAZALI', NULL, 6, 'ENGINEER', 'staff', 'Active', '2022-01-18'),
('S0503', 'SHEIKH MUHAMMAD SYAUQI I\'RFAN BIN SHEIKH OSMAN', NULL, 5, 'CHARGEMAN', 'staff', 'Active', '2022-03-15'),
('S0505', 'WAN MARZUKI BIN WAN ALI', NULL, 6, 'SENIOR ENGINEER', 'staff', 'Resign', '2022-08-15'),
('S0506', 'NUR AISYAH AKMAL BINTI ROSLAND', NULL, 13, 'QMS & SQE ENGINEER', 'staff', 'Active', '2022-08-22'),
('S0509', 'NURUL ALEA ASHIFAH BINTI MAT ZAINAL', NULL, 5, 'PROCESS ENGINEER', 'staff', 'Resign', '2022-10-11'),
('S0514', 'MUHAMMAD AZRIL HAKIMI BIN JASMANI', NULL, 9, 'QMS ENGINEER', 'staff', 'Active', '2023-09-04'),
('S0515', 'ROZIEYANIEEM BINTI RAMLAN', NULL, 15, 'EXECUTIVE', 'staff', 'Active', '2023-12-21'),
('S0516', 'WAN ADURA YANTIE BINTI WAN YEIT', NULL, 6, 'ENGINEER', 'staff', 'Active', '2024-01-02'),
('S0520', 'JUNAIDI BIN ABDULLAH', NULL, 15, 'HUMAN RESOURCES MANAGER', 'staff', 'Active', '2024-05-23'),
('S0522', 'NORATIQAH NAZIHAH BINTI RADZALLI', NULL, 15, 'HUMAN RESOURCES OFFICER', 'staff', 'Active', '2024-07-22'),
('S0525', 'LUQMAN HAKIM BIN USMAN', NULL, 11, 'EHS SUPERVISOR', 'staff', 'Resign', '2024-09-17'),
('S0531', 'MOHAMAD AMIRULAZALY BIN MOHD ZAWAWI', NULL, 12, 'CHARGEMAN', 'staff', 'Active', '2025-05-21'),
('S0533', 'NUR SYAHIRAH SYAZANA BINTI ROSLI', NULL, 12, 'SHIPPING OFFICER', 'staff', 'Active', '2025-05-21'),
('S0537', 'SAFIAH BINTI SARIZEIN', NULL, 15, 'HUMAN RESOURCE OFFICER', 'staff', 'Active', '2025-07-04'),
('S0538', 'TUAN NUR ATIKAH BINTI TUAN SHUKRI', NULL, 9, 'IQC ENGINEER', 'staff', 'Active', '2025-09-22'),
('S0539', 'NUR YASIRAH THARIYJAH BINTI SULAIMAN', NULL, 6, 'ENGINEER', 'staff', 'Active', '2025-09-22'),
('S0541', 'MOHD NORHAZIM BIN ROSHAIDI', NULL, 12, 'ASSISTANT MANAGER', 'staff', 'Active', '2025-11-21'),
('S0542', 'NURULAIN NADHIRAH BINTI SHAIPUZAMAN', NULL, 4, 'ENGINEER', 'staff', 'Active', '2025-11-21'),
('S0543', 'MUHAMMAD AMIENUDDIN BIN MOHAMED', NULL, 12, 'SENIOR EXECUTIVE', 'staff', 'Active', '2025-11-24'),
('S0544', 'MOHD RIDHUAN BIN ROSLAN', NULL, 5, 'CHARGEMAN B0', 'staff', 'Resign', '2025-12-03'),
('S0545', 'NUR ILYANA BINTI ABDUL WAHID', NULL, 12, 'ASSISTANT EXECUTIVE MATERIAL CONTROLLER', 'staff', 'Active', '2026-01-05'),
('S0546', 'HAZIQ ADLI BIN RUSLAN', NULL, 14, 'ACCOUNT OFFICER', 'staff', 'Active', '2026-02-03'),
('S0547', 'SH NOR HASMADI BIN SH ALI', NULL, 6, 'SENIOR ENGINEER', 'staff', 'Active', '2026-02-09'),
('S0548', 'SITI \'ULYA \'ILYANA BINTI ZAINUDDIN', NULL, 13, 'PURCHASING OFFICER', 'staff', 'Resign', '2026-03-02'),
('S0550', 'MUHAMMAD BURHANUDDIN BIN NORDIN', NULL, 6, 'SENIOR TECHNICIAN', 'staff', 'Active', '2026-04-06'),
('S0551', 'MUHAMMAD THAQIF BIN MOHD TAUFEK', NULL, 16, 'MIS OFFICER', 'admin', 'Active', '2026-05-04'),
('S0553', 'SYED FAIZZUL NAIM BIN SYED FAUZI', NULL, 4, 'PROCESS ENGINEER', 'staff', 'Active', '2026-05-21'),
('S0555', 'MUHAMMAD SHAFIQ BIN MOHD KAMARULZAMAN', NULL, 6, 'ENGINEER', 'staff', 'Active', '2026-06-21'),
('S0558', 'BALQIS HUMAIRAH BINTI BADRULHISHAM', NULL, 14, 'ACCOUNT EXECUTIVE', 'staff', 'Active', '2026-07-06'),
('S0559', 'NOORAIN SALWANI BINTI FAUZI', NULL, 4, 'PROCESS ENGINEER', 'staff', 'Active', '2026-07-27'),
('S0562', 'MOHD KAMARULZAMAN BIN RAHMAN', NULL, 1, 'SENIOR ENGINEER', 'staff', 'Active', '2026-09-07'),
('S0563', 'SITI HAJAR NABILA BINTI RUZAIDY', NULL, 12, 'CUSTOMS & TRADE COMPLIANCE EXECUTIVE', 'staff', 'Active', '2026-09-17'),
('S0567', 'MUHAMMAD HARITH RAYYAN BIN MD BADRUL SHAH', NULL, 16, 'MIS OFFICER', 'staff', 'Active', '2026-11-03'),
('TR481', 'NUR HANIS SHUHADA BINTI ABD HAMED', NULL, 11, 'PROTÉGÉ EHS', 'intern', 'End of cotract', '2025-08-21'),
('TR488', 'RAJA NURUL ATIQAH BINTI RAJA ABDUL AZIZ', NULL, 5, 'PROTÉGÉ ENGINEER', 'intern', 'Active', '2025-11-10'),
('TR495', 'MUHAMMAD FAUZAN BIN ABDUL MANAN', NULL, 15, 'PROTÉGÉ HUMAN RESOURCE OFFICER', 'intern', 'Active', '2025-12-31'),
('TR509', 'FATIN NADHIRAH BINTI ABDUL AZIZ', NULL, 14, 'PRACTICAL STUDENT', 'intern', 'End of cotract', '2026-03-30');

-- --------------------------------------------------------

--
-- Table structure for table `user_sessions`
--

CREATE TABLE `user_sessions` (
  `session_id` char(64) NOT NULL,
  `staff_id` varchar(20) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `expires_at` datetime NOT NULL,
  `revoked` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`department_id`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Indexes for table `devices`
--
ALTER TABLE `devices`
  ADD PRIMARY KEY (`device_id`),
  ADD UNIQUE KEY `asset_name` (`asset_name`),
  ADD KEY `fk_devices_type` (`type_id`),
  ADD KEY `fk_devices_location` (`location_name`),
  ADD KEY `fk_devices_department` (`department_id`),
  ADD KEY `fk_devices_assignee` (`assignee_id`);

--
-- Indexes for table `device_assignments`
--
ALTER TABLE `device_assignments`
  ADD PRIMARY KEY (`assignment_id`),
  ADD KEY `fk_assign_device` (`device_id`),
  ADD KEY `fk_assign_staff` (`staff_id`),
  ADD KEY `fk_assign_by` (`assigned_by`);

--
-- Indexes for table `device_audit_log`
--
ALTER TABLE `device_audit_log`
  ADD PRIMARY KEY (`log_id`),
  ADD KEY `fk_audit_device` (`device_id`),
  ADD KEY `fk_audit_user` (`done_by`);

--
-- Indexes for table `device_types`
--
ALTER TABLE `device_types`
  ADD PRIMARY KEY (`type_id`);

--
-- Indexes for table `printer_details`
--
ALTER TABLE `printer_details`
  ADD PRIMARY KEY (`device_id`),
  ADD UNIQUE KEY `mac_address` (`mac_address`);

--
-- Indexes for table `stock_items`
--
ALTER TABLE `stock_items`
  ADD PRIMARY KEY (`stock_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`staff_id`),
  ADD KEY `idx_users_department` (`department_id`),
  ADD KEY `idx_users_name` (`full_name`);

--
-- Indexes for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD PRIMARY KEY (`session_id`),
  ADD KEY `fk_sessions_user` (`staff_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `department_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `devices`
--
ALTER TABLE `devices`
  MODIFY `device_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `device_assignments`
--
ALTER TABLE `device_assignments`
  MODIFY `assignment_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `device_audit_log`
--
ALTER TABLE `device_audit_log`
  MODIFY `log_id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock_items`
--
ALTER TABLE `stock_items`
  MODIFY `stock_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `devices`
--
ALTER TABLE `devices`
  ADD CONSTRAINT `fk_devices_assignee` FOREIGN KEY (`assignee_id`) REFERENCES `users` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_devices_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`department_id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_devices_type` FOREIGN KEY (`type_id`) REFERENCES `device_types` (`type_id`) ON UPDATE CASCADE;

--
-- Constraints for table `device_assignments`
--
ALTER TABLE `device_assignments`
  ADD CONSTRAINT `fk_assign_by` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_assign_device` FOREIGN KEY (`device_id`) REFERENCES `devices` (`device_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_assign_staff` FOREIGN KEY (`staff_id`) REFERENCES `users` (`staff_id`) ON UPDATE CASCADE;

--
-- Constraints for table `device_audit_log`
--
ALTER TABLE `device_audit_log`
  ADD CONSTRAINT `fk_audit_device` FOREIGN KEY (`device_id`) REFERENCES `devices` (`device_id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_audit_user` FOREIGN KEY (`done_by`) REFERENCES `users` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `printer_details`
--
ALTER TABLE `printer_details`
  ADD CONSTRAINT `fk_printer_device` FOREIGN KEY (`device_id`) REFERENCES `devices` (`device_id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`department_id`) ON UPDATE CASCADE;

--
-- Constraints for table `user_sessions`
--
ALTER TABLE `user_sessions`
  ADD CONSTRAINT `fk_sessions_user` FOREIGN KEY (`staff_id`) REFERENCES `users` (`staff_id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
