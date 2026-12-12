-- phpMyAdmin SQL Dump
-- version 4.9.7
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Dec 08, 2026 at 12:43 PM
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
  `location_id` int(10) UNSIGNED DEFAULT NULL,
  `location_name` varchar(40) NOT NULL,
  `code` varchar(4) NOT NULL,
  `sort_order` smallint(6) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`department_id`, `department_name`, `location_id`, `location_name`, `code`, `sort_order`) VALUES
(1, 'Component', NULL, 'COMP', 'COMP', 1),
(2, 'Core', NULL, 'CORE', 'CORE', 2),
(3, 'Production', NULL, '', 'PROD', 3),
(4, 'Engineering', NULL, '', 'ENG', 4),
(5, 'Technical Service', NULL, '', 'TS', 5),
(6, 'Process Technology', NULL, '', 'PT', 6),
(7, 'Process Management', NULL, '', 'PM', 7),
(8, 'Project Management', NULL, '', 'PJM', 8),
(9, 'Quality Management', NULL, '', 'QM', 9),
(10, 'QSE', NULL, '', 'QSE', 10),
(11, 'EHS', NULL, '', 'EHS', 11),
(12, 'Logistic', NULL, '', 'LOG', 12),
(13, 'Purchasing', NULL, '', 'PUR', 13),
(14, 'Account', NULL, '', 'ACC', 14),
(15, 'Human Resource', NULL, '', 'HR', 15),
(16, 'MIS', NULL, '', 'MIS', 16),
(17, 'Management', NULL, '', 'MGMT', 17),
(18, 'PIE', NULL, '', 'PIE', 18),
(19, 'ME WIROB', NULL, '', 'MEW', 19),
(20, 'Not assigned', NULL, '', 'NA', 20);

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
  `status` enum('spare','in-use','faulty') NOT NULL,
  `serial_number` varchar(50) NOT NULL,
  `location_id` int(10) UNSIGNED DEFAULT NULL,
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
-- Table structure for table `locations`
--

CREATE TABLE `locations` (
  `location_id` int(10) UNSIGNED NOT NULL,
  `location_name` varchar(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8;

-- --------------------------------------------------------

--
-- Table structure for table `printer_details`
--

CREATE TABLE `printer_details` (
  `device_id` int(10) UNSIGNED NOT NULL,
  `ip_address` varchar(15) DEFAULT NULL,
  `mac_address` char(17) DEFAULT NULL,
  `admin_username` varchar(50) DEFAULT NULL,
  `admin_password` varbinary(255) DEFAULT NULL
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
  `status` enum('Active','Resign','Lay off','End of cotract','Retired','Terminated') NOT NULL DEFAULT 'Active',
  `joined_date` date NOT NULL
) ;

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
  ADD UNIQUE KEY `code` (`code`),
  ADD KEY `fk_departments_location` (`location_id`);

--
-- Indexes for table `devices`
--
ALTER TABLE `devices`
  ADD PRIMARY KEY (`device_id`),
  ADD UNIQUE KEY `asset_name` (`asset_name`),
  ADD KEY `fk_devices_type` (`type_id`),
  ADD KEY `fk_devices_location` (`location_id`),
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
-- Indexes for table `locations`
--
ALTER TABLE `locations`
  ADD PRIMARY KEY (`location_id`);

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
-- AUTO_INCREMENT for table `locations`
--
ALTER TABLE `locations`
  MODIFY `location_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock_items`
--
ALTER TABLE `stock_items`
  MODIFY `stock_id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `departments`
--
ALTER TABLE `departments`
  ADD CONSTRAINT `fk_departments_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`location_id`) ON DELETE SET NULL;

--
-- Constraints for table `devices`
--
ALTER TABLE `devices`
  ADD CONSTRAINT `fk_devices_assignee` FOREIGN KEY (`assignee_id`) REFERENCES `users` (`staff_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_devices_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`department_id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_devices_location` FOREIGN KEY (`location_id`) REFERENCES `locations` (`location_id`) ON DELETE SET NULL,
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
