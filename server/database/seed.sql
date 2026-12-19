-- =====================================================================
-- INITIAL SEED DATA FOR MENTOR-MENTEE MANAGEMENT SYSTEM
-- Periyar University — Department of Computer Science
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Insert Default Roles
INSERT INTO `roles` (`id`, `name`, `description`) VALUES
(1, 'Admin', 'System Administrator / Global Admin'),
(2, 'Mentor', 'Faculty Mentor'),
(3, 'Student', 'Student Mentee'),
(4, 'Dept HOD', 'Department Head - Manages all details of their assigned department'),
(5, 'Dept Coordinator', 'Department Faculty Coordinator - Equal rights as Dept HOD for assigned department'),
(6, 'Psychology Staff', 'Psychology Counsellor - Reviews counselling requests, approves/rejects, and records student remarks')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `description` = VALUES(`description`);

-- 2. Insert Default Department
INSERT INTO `departments` (`id`, `code`, `name`) VALUES
(1, 'CS', 'Department of Computer Science')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

-- 3. Insert Default System Settings
INSERT INTO `system_settings` (`setting_key`, `setting_value`, `description`) VALUES
('current_academic_year', '2025-2026', 'Current active academic year'),
('system_name', 'Mentor-Mentee Management System', 'Application display name'),
('department_name', 'Department of Computer Science', 'Department title')
ON DUPLICATE KEY UPDATE `setting_value` = VALUES(`setting_value`);

-- 4. Default Admin User Account (Email: admin@department.edu | Password: admin123)
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`) VALUES
(1, 1, 'admin@department.edu', '$2a$10$T.D80UbDBzAfU4Y72gdabul7cow70LYpy3r4VPFNRLY7Uw2rGtuUK', 'Active')
ON DUPLICATE KEY UPDATE `status` = 'Active';

SET FOREIGN_KEY_CHECKS = 1;
