-- Mentor-Mentee System SQL Backup
-- Database: mentor_mentee_db
-- Generated: 2026-12-02T15:46:40.735Z
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `audit_logs`;
CREATE TABLE `audit_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `action` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `module` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `details` text COLLATE utf8mb4_unicode_ci,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `entity_type` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity_id` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `previous_value` text COLLATE utf8mb4_unicode_ci,
  `new_value` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `idx_audit_user` (`user_id`),
  KEY `idx_audit_action` (`action`,`module`),
  CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (1, NULL, 'USER_LOGIN', 'AUTH', '{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-12-02 21:06:25', NULL, NULL, NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (2, NULL, 'USER_LOGIN', 'AUTH', '{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_admin_1796226398986@edu.in\"}}', '::1', 'node', '2026-12-02 21:16:39', NULL, NULL, NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (3, NULL, 'USER_LOGIN', 'AUTH', '{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_hod_1796226398986@edu.in\"}}', '::1', 'node', '2026-12-02 21:16:39', NULL, NULL, NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (4, NULL, 'USER_LOGIN', 'AUTH', '{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_coord_1796226398986@edu.in\"}}', '::1', 'node', '2026-12-02 21:16:40', NULL, NULL, NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (5, NULL, 'USER_LOGIN', 'AUTH', '{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_m1_1796226398986@edu.in\"}}', '::1', 'node', '2026-12-02 21:16:40', NULL, NULL, NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (6, NULL, 'USER_LOGIN', 'AUTH', '{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_s1_1796226398986@edu.in\"}}', '::1', 'node', '2026-12-02 21:16:40', NULL, NULL, NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (7, 5, 'CONFIDENTIAL_NOTE_CREATED', 'COUNSELLING', 'Recorded confidential counselling follow-up for student #1 (content omitted for privacy)', '::1', 'node', '2026-12-02 21:16:40', 'CONFIDENTIAL_NOTE', '1', NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (8, 7, 'CERTIFICATE_SUBMITTED', 'CERTIFICATES', 'Submitted certificate for \"Cloud Computing\"', '::1', 'node', '2026-12-02 21:16:40', 'SWAYAM_CERTIFICATE', '1', NULL, '{\"platform\":\"NPTEL\",\"courseName\":\"Cloud Computing\"}');
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (9, 5, 'CERTIFICATE_VERIFIED', 'CERTIFICATES', 'Certificate #1 Verified', '::1', 'node', '2026-12-02 21:16:40', 'SWAYAM_CERTIFICATE', '1', 'Pending Verification', 'Verified');
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (10, 7, 'STUDENT_REQUEST_CREATED', 'REQUESTS', 'Submitted request \"Lab Access\"', '::1', 'node', '2026-12-02 21:16:40', 'STUDENT_REQUEST', '1', NULL, NULL);
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (11, 5, 'STUDENT_REQUEST_RESOLVED', 'REQUESTS', 'Updated request #1 to Resolved', '::1', 'node', '2026-12-02 21:16:40', 'STUDENT_REQUEST', '1', 'Open', 'Resolved');
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (12, 5, 'REPORT_CREATED', 'REPORTS', 'Created mentoring report RPT-2025-2026-00566 (Submitted)', '::1', 'node', '2026-12-02 21:16:40', 'MENTORING_REPORT', '1', NULL, '{\"reportCode\":\"RPT-2025-2026-00566\",\"status\":\"Submitted\"}');
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (13, 4, 'REPORT_VERIFIED', 'REPORTS', 'Coordinator action \"verify\" on report #1', '::1', 'node', '2026-12-02 21:16:40', 'MENTORING_REPORT', '1', 'Submitted', 'Verified');
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (14, 3, 'REPORT_APPROVED', 'REPORTS', 'HOD action \"approve\" on report #1', '::1', 'node', '2026-12-02 21:16:40', 'MENTORING_REPORT', '1', 'Verified', 'Approved');
INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `module`, `details`, `ip_address`, `user_agent`, `created_at`, `entity_type`, `entity_id`, `previous_value`, `new_value`) VALUES (15, 5, 'REPORT_AMENDMENT_CREATED', 'REPORTS', 'Created amendment v2 for RPT-2025-2026-00566', '::1', 'node', '2026-12-02 21:16:40', 'MENTORING_REPORT', '2', NULL, NULL);

DROP TABLE IF EXISTS `confidential_counselling_notes`;
CREATE TABLE `confidential_counselling_notes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `mentor_id` int NOT NULL,
  `session_id` int DEFAULT NULL,
  `counselling_type` enum('Personal','Academic','Career','Higher Education','Placement','Skill Development') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Personal',
  `notes` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `recommendations` text COLLATE utf8mb4_unicode_ci,
  `follow_up_status` enum('Open','In Progress','Resolved') COLLATE utf8mb4_unicode_ci DEFAULT 'Open',
  `follow_up_date` date DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ccn_student` (`student_id`),
  KEY `idx_ccn_mentor` (`mentor_id`),
  KEY `fk_ccn_session` (`session_id`),
  CONSTRAINT `fk_ccn_mentor` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_ccn_session` FOREIGN KEY (`session_id`) REFERENCES `counselling_sessions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_ccn_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `confidential_counselling_notes` (`id`, `student_id`, `mentor_id`, `session_id`, `counselling_type`, `notes`, `recommendations`, `follow_up_status`, `follow_up_date`, `created_at`, `updated_at`, `deleted_at`) VALUES (1, 1, 1, NULL, 'Personal', 'Private test', NULL, 'Open', NULL, '2026-12-02 21:16:40', '2026-12-02 21:16:40', NULL);

DROP TABLE IF EXISTS `counselling_sessions`;
CREATE TABLE `counselling_sessions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `mentor_id` int NOT NULL,
  `semester` tinyint NOT NULL,
  `session_date` date NOT NULL,
  `category` enum('Academic','Attendance','Career','Personal','Disciplinary') COLLATE utf8mb4_unicode_ci DEFAULT 'Academic',
  `discussion_summary` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `action_plan` text COLLATE utf8mb4_unicode_ci,
  `mentor_remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  `meeting_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `session_time` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `meeting_mode` enum('Individual','Group','Online') COLLATE utf8mb4_unicode_ci DEFAULT 'Individual',
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `follow_up_date` date DEFAULT NULL,
  `status` enum('Scheduled','Completed','Follow-up Required','Closed') COLLATE utf8mb4_unicode_ci DEFAULT 'Completed',
  `is_confidential` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_counselling_student` (`student_id`),
  KEY `idx_counselling_mentor` (`mentor_id`),
  CONSTRAINT `counselling_sessions_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `counselling_sessions_ibfk_2` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `database_backups`;
CREATE TABLE `database_backups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `filename` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `storage_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint DEFAULT '0',
  `backup_type` enum('Manual','Scheduled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Manual',
  `status` enum('Success','Failed','In Progress') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Success',
  `triggered_by` int DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_backup_created` (`created_at`),
  KEY `fk_backup_user` (`triggered_by`),
  CONSTRAINT `fk_backup_user` FOREIGN KEY (`triggered_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `departments`;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `departments` (`id`, `code`, `name`, `created_at`, `updated_at`) VALUES (1, 'CS', 'Department of Computer Science', '2026-12-02 20:08:44', '2026-12-02 20:08:44');

DROP TABLE IF EXISTS `digital_forms`;
CREATE TABLE `digital_forms` (
  `id` int NOT NULL AUTO_INCREMENT,
  `form_type` enum('Student Information Form','Mentor Meeting Feedback','Mentee Satisfaction Survey','Academic Progress Form','Student Problem/Request Form','Parent Interaction Record','Semester-end Mentoring Feedback') COLLATE utf8mb4_unicode_ci NOT NULL,
  `student_id` int NOT NULL,
  `mentor_id` int DEFAULT NULL,
  `submitted_by` int NOT NULL,
  `semester` tinyint DEFAULT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `form_data` json NOT NULL,
  `status` enum('Draft','Submitted','Reviewed','Action Taken','Closed') COLLATE utf8mb4_unicode_ci DEFAULT 'Submitted',
  `action_taken` text COLLATE utf8mb4_unicode_ci,
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_df_student` (`student_id`),
  KEY `idx_df_type` (`form_type`),
  KEY `idx_df_status` (`status`),
  KEY `fk_df_mentor` (`mentor_id`),
  KEY `fk_df_submitter` (`submitted_by`),
  KEY `fk_df_reviewer` (`reviewed_by`),
  CONSTRAINT `fk_df_mentor` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_df_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_df_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_df_submitter` FOREIGN KEY (`submitted_by`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `mentor_assignments`;
CREATE TABLE `mentor_assignments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mentor_id` int NOT NULL,
  `student_id` int NOT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `assigned_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_assignment_mentor` (`mentor_id`),
  KEY `idx_assignment_student` (`student_id`),
  CONSTRAINT `mentor_assignments_ibfk_1` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `mentor_assignments_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `mentor_assignments` (`id`, `mentor_id`, `student_id`, `academic_year`, `is_active`, `assigned_at`, `updated_at`) VALUES (1, 1, 1, '2025-2026', 1, '2026-12-02 21:16:39', '2026-12-02 21:16:39');
INSERT INTO `mentor_assignments` (`id`, `mentor_id`, `student_id`, `academic_year`, `is_active`, `assigned_at`, `updated_at`) VALUES (2, 2, 2, '2025-2026', 1, '2026-12-02 21:16:39', '2026-12-02 21:16:39');

DROP TABLE IF EXISTS `mentor_meetings`;
CREATE TABLE `mentor_meetings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mentor_id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `meeting_type` enum('Online','Offline') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Online',
  `meeting_date` date NOT NULL,
  `meeting_time` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `venue_or_link` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `agenda` text COLLATE utf8mb4_unicode_ci,
  `status` enum('Scheduled','Completed','Cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'Scheduled',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_meeting_mentor` (`mentor_id`),
  CONSTRAINT `mentor_meetings_ibfk_1` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `mentor_observations`;
CREATE TABLE `mentor_observations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `mentor_id` int DEFAULT NULL,
  `semester_no` tinyint NOT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `communication_skills` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `behaviour` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `discipline` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `leadership` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `programming_skills` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `attendance_rating` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `participation` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `overall_improvement` enum('Excellent','Good','Average','Poor') COLLATE utf8mb4_unicode_ci DEFAULT 'Good',
  `mentor_remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_observation_semester` (`student_id`,`semester_no`),
  KEY `mentor_id` (`mentor_id`),
  KEY `idx_observation_student` (`student_id`),
  CONSTRAINT `mentor_observations_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `mentor_observations_ibfk_2` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `mentoring_reports`;
CREATE TABLE `mentoring_reports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `report_code` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `report_type` enum('Semester','Annual','Mentee','Department') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Semester',
  `mentor_id` int NOT NULL,
  `student_id` int DEFAULT NULL,
  `department_id` int NOT NULL DEFAULT '1',
  `semester` tinyint DEFAULT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '2025-2026',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary_data` json DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `status` enum('Draft','Submitted','Under Verification','Returned for Correction','Verified','Approved') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Draft',
  `version` int NOT NULL DEFAULT '1',
  `parent_report_id` int DEFAULT NULL,
  `submitted_at` datetime DEFAULT NULL,
  `verified_by` int DEFAULT NULL,
  `verified_at` datetime DEFAULT NULL,
  `approved_by` int DEFAULT NULL,
  `approved_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_report_code_ver` (`report_code`,`version`),
  KEY `idx_mr_mentor` (`mentor_id`),
  KEY `idx_mr_status` (`status`),
  KEY `idx_mr_year_sem` (`academic_year`,`semester`),
  KEY `fk_mr_student` (`student_id`),
  KEY `fk_mr_dept` (`department_id`),
  CONSTRAINT `fk_mr_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mr_mentor` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_mr_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `mentoring_reports` (`id`, `report_code`, `report_type`, `mentor_id`, `student_id`, `department_id`, `semester`, `academic_year`, `title`, `summary_data`, `remarks`, `status`, `version`, `parent_report_id`, `submitted_at`, `verified_by`, `verified_at`, `approved_by`, `approved_at`, `created_at`, `updated_at`) VALUES (1, 'RPT-2025-2026-00566', 'Semester', 1, NULL, 1, 1, '2025-2026', 'Sem 1 Report', '[object Object]', NULL, 'Approved', 1, NULL, '2026-12-02 21:16:41', 4, '2026-12-02 21:16:40', 3, '2026-12-02 21:16:40', '2026-12-02 21:16:40', '2026-12-02 21:16:40');
INSERT INTO `mentoring_reports` (`id`, `report_code`, `report_type`, `mentor_id`, `student_id`, `department_id`, `semester`, `academic_year`, `title`, `summary_data`, `remarks`, `status`, `version`, `parent_report_id`, `submitted_at`, `verified_by`, `verified_at`, `approved_by`, `approved_at`, `created_at`, `updated_at`) VALUES (2, 'RPT-2025-2026-00566', 'Semester', 1, NULL, 1, 1, '2025-2026', 'Sem 1 Report (Amendment v2)', '[object Object]', NULL, 'Draft', 2, 1, NULL, NULL, NULL, NULL, NULL, '2026-12-02 21:16:40', '2026-12-02 21:16:40');

DROP TABLE IF EXISTS `mentors`;
CREATE TABLE `mentors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `employee_id` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `first_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `designation` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  `profile_image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `employee_id` (`employee_id`),
  KEY `department_id` (`department_id`),
  KEY `idx_mentor_employee_id` (`employee_id`),
  CONSTRAINT `mentors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `mentors_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `mentors` (`id`, `user_id`, `department_id`, `employee_id`, `first_name`, `last_name`, `designation`, `phone`, `created_at`, `updated_at`, `deleted_at`, `profile_image_url`) VALUES (1, 5, 1, 'EMP1_1796226398986', 'MentorOne', NULL, NULL, NULL, '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, NULL);
INSERT INTO `mentors` (`id`, `user_id`, `department_id`, `employee_id`, `first_name`, `last_name`, `designation`, `phone`, `created_at`, `updated_at`, `deleted_at`, `profile_image_url`) VALUES (2, 6, 1, 'EMP2_1796226398986', 'MentorTwo', NULL, NULL, NULL, '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, NULL);

DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `recipient_user_id` int NOT NULL,
  `notification_type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `related_entity_type` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `related_record_id` int DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `read_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user_read` (`recipient_user_id`,`is_read`),
  KEY `idx_notif_created` (`created_at`),
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`recipient_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `notifications` (`id`, `recipient_user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_record_id`, `is_read`, `read_at`, `created_at`) VALUES (1, 5, 'CERTIFICATE_SUBMITTED', 'New SWAYAM/NPTEL Certificate Submitted', 'A NPTEL certificate for \"Cloud Computing\" is pending your verification.', 'SWAYAM_CERTIFICATE', 1, 0, NULL, '2026-12-02 21:16:40');
INSERT INTO `notifications` (`id`, `recipient_user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_record_id`, `is_read`, `read_at`, `created_at`) VALUES (2, 7, 'CERTIFICATE_STATUS_UPDATED', 'Certificate Verified', 'Your NPTEL certificate for \"Cloud Computing\" has been marked as Verified. Remarks: Good', 'SWAYAM_CERTIFICATE', 1, 0, NULL, '2026-12-02 21:16:40');
INSERT INTO `notifications` (`id`, `recipient_user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_record_id`, `is_read`, `read_at`, `created_at`) VALUES (3, 5, 'STUDENT_REQUEST', 'New Student Request: Lab Access', 'A mentee submitted a Medium priority Academic request.', 'STUDENT_REQUEST', 1, 0, NULL, '2026-12-02 21:16:40');
INSERT INTO `notifications` (`id`, `recipient_user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_record_id`, `is_read`, `read_at`, `created_at`) VALUES (4, 7, 'STUDENT_REQUEST_UPDATED', 'Request Update: Lab Access', 'Your request is now \"Resolved\". Action: Granted', 'STUDENT_REQUEST', 1, 0, NULL, '2026-12-02 21:16:40');
INSERT INTO `notifications` (`id`, `recipient_user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_record_id`, `is_read`, `read_at`, `created_at`) VALUES (5, 4, 'REPORT_SUBMITTED', 'Mentoring Report Submitted for Verification', 'Report \"Sem 1 Report\" (RPT-2025-2026-00566) was submitted for verification.', 'MENTORING_REPORT', 1, 0, NULL, '2026-12-02 21:16:40');
INSERT INTO `notifications` (`id`, `recipient_user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_record_id`, `is_read`, `read_at`, `created_at`) VALUES (6, 3, 'REPORT_VERIFIED', 'Report Verified & Ready for HOD Approval', 'Report \"Sem 1 Report\" (RPT-2025-2026-00566) was verified by Coordinator.', 'MENTORING_REPORT', 1, 0, NULL, '2026-12-02 21:16:40');
INSERT INTO `notifications` (`id`, `recipient_user_id`, `notification_type`, `title`, `message`, `related_entity_type`, `related_record_id`, `is_read`, `read_at`, `created_at`) VALUES (7, 5, 'REPORT_APPROVED', 'Mentoring Report Approved', 'Your report \"Sem 1 Report\" (RPT-2025-2026-00566) was Approved by HOD. Remarks: Approved', 'MENTORING_REPORT', 1, 0, NULL, '2026-12-02 21:16:40');

DROP TABLE IF EXISTS `report_approval_history`;
CREATE TABLE `report_approval_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `report_id` int NOT NULL,
  `action` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `from_status` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `to_status` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `performed_by` int NOT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rah_report` (`report_id`),
  KEY `fk_rah_user` (`performed_by`),
  CONSTRAINT `fk_rah_report` FOREIGN KEY (`report_id`) REFERENCES `mentoring_reports` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rah_user` FOREIGN KEY (`performed_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `report_approval_history` (`id`, `report_id`, `action`, `from_status`, `to_status`, `performed_by`, `remarks`, `created_at`) VALUES (1, 1, 'CREATED_AND_SUBMITTED', NULL, 'Submitted', 5, NULL, '2026-12-02 21:16:40');
INSERT INTO `report_approval_history` (`id`, `report_id`, `action`, `from_status`, `to_status`, `performed_by`, `remarks`, `created_at`) VALUES (2, 1, 'COORDINATOR_VERIFY', 'Submitted', 'Verified', 4, 'Verified', '2026-12-02 21:16:40');
INSERT INTO `report_approval_history` (`id`, `report_id`, `action`, `from_status`, `to_status`, `performed_by`, `remarks`, `created_at`) VALUES (3, 1, 'HOD_APPROVE', 'Verified', 'Approved', 3, 'Approved', '2026-12-02 21:16:40');
INSERT INTO `report_approval_history` (`id`, `report_id`, `action`, `from_status`, `to_status`, `performed_by`, `remarks`, `created_at`) VALUES (4, 2, 'AMENDMENT_CREATED', 'Approved', 'Draft', 5, 'Amendment v2 created from report #1', '2026-12-02 21:16:40');

DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES (1, 'Admin', 'System Administrator / Head of Department', '2026-12-02 20:08:44', '2026-12-02 20:08:44');
INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES (2, 'Mentor', 'Faculty Mentor', '2026-12-02 20:08:44', '2026-12-02 20:08:44');
INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES (3, 'Student', 'Student Mentee', '2026-12-02 20:08:44', '2026-12-02 20:08:44');
INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES (4, 'HOD', 'Head of Department', '2026-12-02 21:03:58', '2026-12-02 21:03:58');
INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES (5, 'Coordinator', 'Mentoring Coordinator', '2026-12-02 21:03:58', '2026-12-02 21:03:58');

DROP TABLE IF EXISTS `student_academic_marks`;
CREATE TABLE `student_academic_marks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `semester_no` tinyint NOT NULL,
  `internal_marks` decimal(5,2) DEFAULT NULL,
  `university_marks` decimal(5,2) DEFAULT NULL,
  `total_marks` decimal(5,2) DEFAULT NULL,
  `grade` varchar(5) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cgpa` decimal(4,2) DEFAULT NULL,
  `percentage` decimal(5,2) DEFAULT NULL,
  `arrear_count` tinyint DEFAULT '0',
  `arrear_subjects` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_semester` (`student_id`,`semester_no`),
  KEY `idx_marks_student` (`student_id`),
  CONSTRAINT `student_academic_marks_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `student_achievements`;
CREATE TABLE `student_achievements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` enum('Technical','Sports','Cultural','Academic','Certification','Hackathon') COLLATE utf8mb4_unicode_ci NOT NULL,
  `event_date` date DEFAULT NULL,
  `achievement_level` enum('Department','College','State','National','International') COLLATE utf8mb4_unicode_ci DEFAULT 'College',
  `certificate_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `verification_status` enum('Pending','Approved','Rejected') COLLATE utf8mb4_unicode_ci DEFAULT 'Pending',
  `verified_by` int DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `verified_by` (`verified_by`),
  KEY `idx_achievement_student` (`student_id`),
  CONSTRAINT `student_achievements_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `student_achievements_ibfk_2` FOREIGN KEY (`verified_by`) REFERENCES `mentors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `student_assignments_projects`;
CREATE TABLE `student_assignments_projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `semester_no` tinyint NOT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `record_type` enum('Assignment','Project','Lab') COLLATE utf8mb4_unicode_ci DEFAULT 'Assignment',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_name` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Pending','In Progress','Submitted','Evaluated') COLLATE utf8mb4_unicode_ci DEFAULT 'Pending',
  `score` decimal(5,2) DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sap_student` (`student_id`),
  CONSTRAINT `fk_sap_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `student_attendance`;
CREATE TABLE `student_attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `semester_no` tinyint NOT NULL,
  `attendance_percentage` decimal(5,2) DEFAULT NULL,
  `shortage_days` tinyint DEFAULT '0',
  `total_working_days` smallint DEFAULT NULL,
  `days_present` smallint DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_attendance_semester` (`student_id`,`semester_no`),
  KEY `idx_attendance_student` (`student_id`),
  CONSTRAINT `student_attendance_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `student_documents`;
CREATE TABLE `student_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `category` enum('Mentoring Document','Academic Document','Progress Report','Meeting Record','Mentor Recommendation','SWAYAM/NPTEL Certificate','Other') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Academic Document',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `original_filename` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `storage_key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mime_type` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_size` bigint NOT NULL,
  `uploaded_by` int DEFAULT NULL,
  `semester` tinyint DEFAULT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `verification_status` enum('N/A','Pending','Verified','Rejected') COLLATE utf8mb4_unicode_ci DEFAULT 'N/A',
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `is_confidential` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_doc_student` (`student_id`),
  KEY `idx_doc_cat` (`category`),
  KEY `idx_doc_sem_year` (`semester`,`academic_year`),
  KEY `fk_doc_uploader` (`uploaded_by`),
  CONSTRAINT `fk_doc_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_doc_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `student_placements`;
CREATE TABLE `student_placements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `placement_type` enum('On-Campus','Off-Campus','Internship','Higher Studies') COLLATE utf8mb4_unicode_ci NOT NULL,
  `company_or_institution` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `designation` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `package_lpa` decimal(5,2) DEFAULT NULL,
  `offer_letter_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Selected','In-Process','Appeared') COLLATE utf8mb4_unicode_ci DEFAULT 'Selected',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_placement_student` (`student_id`),
  CONSTRAINT `student_placements_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `student_requests`;
CREATE TABLE `student_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `mentor_id` int DEFAULT NULL,
  `subject` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` enum('Academic','Attendance','Personal','Infrastructure','Hostel/Transport','Other') COLLATE utf8mb4_unicode_ci DEFAULT 'Academic',
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `priority` enum('Low','Medium','High','Urgent') COLLATE utf8mb4_unicode_ci DEFAULT 'Medium',
  `status` enum('Open','In Progress','Resolved','Closed') COLLATE utf8mb4_unicode_ci DEFAULT 'Open',
  `action_taken` text COLLATE utf8mb4_unicode_ci,
  `resolved_by` int DEFAULT NULL,
  `resolved_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sr_student` (`student_id`),
  KEY `idx_sr_mentor` (`mentor_id`),
  KEY `idx_sr_status` (`status`),
  KEY `fk_sr_resolver` (`resolved_by`),
  CONSTRAINT `fk_sr_mentor` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_resolver` FOREIGN KEY (`resolved_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_sr_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `student_requests` (`id`, `student_id`, `mentor_id`, `subject`, `category`, `description`, `priority`, `status`, `action_taken`, `resolved_by`, `resolved_at`, `created_at`, `updated_at`) VALUES (1, 1, 1, 'Lab Access', 'Academic', 'Need lab access', 'Medium', 'Resolved', 'Granted', 5, '2026-12-02 21:16:40', '2026-12-02 21:16:40', '2026-12-02 21:16:40');

DROP TABLE IF EXISTS `student_subject_attendance`;
CREATE TABLE `student_subject_attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `semester_no` tinyint NOT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `subject_code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_classes` int DEFAULT '0',
  `attended_classes` int DEFAULT '0',
  `attendance_percentage` decimal(5,2) DEFAULT '0.00',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_att_subj` (`student_id`,`semester_no`,`subject_code`),
  KEY `idx_ssa_student` (`student_id`),
  CONSTRAINT `fk_ssa_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `student_subject_marks`;
CREATE TABLE `student_subject_marks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `semester_no` tinyint NOT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `subject_code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `subject_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `internal_marks` decimal(5,2) DEFAULT NULL,
  `external_marks` decimal(5,2) DEFAULT NULL,
  `total_marks` decimal(5,2) DEFAULT NULL,
  `max_marks` decimal(5,2) DEFAULT '100.00',
  `grade` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_arrear` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_subj_sem` (`student_id`,`semester_no`,`subject_code`),
  KEY `idx_ssm_student` (`student_id`),
  CONSTRAINT `fk_ssm_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS `students`;
CREATE TABLE `students` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `department_id` int NOT NULL,
  `roll_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `register_number` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `first_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `batch_year` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `current_semester` tinyint NOT NULL DEFAULT '1',
  `section` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'A',
  `learner_category` enum('Normal','Slow Learner','Advanced Learner') COLLATE utf8mb4_unicode_ci DEFAULT 'Normal',
  `learner_notes` text COLLATE utf8mb4_unicode_ci,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `parent_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `blood_group` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `father_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mother_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `course` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'B.E. Computer Science & Engineering',
  `profile_image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `umis_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `abc_id` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `swayam_nptel_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `admission_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `admission_date` date DEFAULT NULL,
  `technical_skills` text COLLATE utf8mb4_unicode_ci,
  `career_goals` text COLLATE utf8mb4_unicode_ci,
  `workshops_seminars` text COLLATE utf8mb4_unicode_ci,
  `guardian_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `guardian_phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `roll_number` (`roll_number`),
  UNIQUE KEY `register_number` (`register_number`),
  KEY `department_id` (`department_id`),
  KEY `idx_student_roll` (`roll_number`),
  KEY `idx_student_reg` (`register_number`),
  KEY `idx_student_batch` (`batch_year`,`current_semester`),
  CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `students_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `students` (`id`, `user_id`, `department_id`, `roll_number`, `register_number`, `first_name`, `last_name`, `batch_year`, `current_semester`, `section`, `learner_category`, `learner_notes`, `phone`, `parent_phone`, `created_at`, `updated_at`, `deleted_at`, `email`, `blood_group`, `address`, `father_name`, `mother_name`, `course`, `profile_image_url`, `umis_id`, `abc_id`, `swayam_nptel_id`, `academic_year`, `admission_type`, `admission_date`, `technical_skills`, `career_goals`, `workshops_seminars`, `guardian_name`, `guardian_phone`) VALUES (1, 7, 1, 'R1_1796226398986', 'R1_1796226398986', 'StuOne', NULL, '2025-2027', 1, 'A', 'Normal', NULL, NULL, NULL, '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, NULL, NULL, NULL, NULL, NULL, 'B.E. Computer Science & Engineering', NULL, NULL, NULL, NULL, '2025-2026', NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `students` (`id`, `user_id`, `department_id`, `roll_number`, `register_number`, `first_name`, `last_name`, `batch_year`, `current_semester`, `section`, `learner_category`, `learner_notes`, `phone`, `parent_phone`, `created_at`, `updated_at`, `deleted_at`, `email`, `blood_group`, `address`, `father_name`, `mother_name`, `course`, `profile_image_url`, `umis_id`, `abc_id`, `swayam_nptel_id`, `academic_year`, `admission_type`, `admission_date`, `technical_skills`, `career_goals`, `workshops_seminars`, `guardian_name`, `guardian_phone`) VALUES (2, 8, 1, 'R2_1796226398986', 'R2_1796226398986', 'StuTwo', NULL, '2025-2027', 1, 'A', 'Normal', NULL, NULL, NULL, '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, NULL, NULL, NULL, NULL, NULL, 'B.E. Computer Science & Engineering', NULL, NULL, NULL, NULL, '2025-2026', NULL, NULL, NULL, NULL, NULL, NULL, NULL);

DROP TABLE IF EXISTS `swayam_certificates`;
CREATE TABLE `swayam_certificates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `platform` enum('SWAYAM','NPTEL','Other') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'NPTEL',
  `course_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `course_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `course_duration` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `enrollment_date` date DEFAULT NULL,
  `completion_date` date DEFAULT NULL,
  `score_or_grade` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `certificate_number` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `document_id` int DEFAULT NULL,
  `semester` tinyint NOT NULL DEFAULT '1',
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '2025-2026',
  `verification_status` enum('Pending Verification','Verified','Rejected') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending Verification',
  `verified_by` int DEFAULT NULL,
  `verification_date` datetime DEFAULT NULL,
  `remarks` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_swayam_student` (`student_id`),
  KEY `idx_swayam_status` (`verification_status`),
  KEY `idx_swayam_platform` (`platform`),
  KEY `idx_swayam_sem_yr` (`semester`,`academic_year`),
  KEY `fk_swayam_doc` (`document_id`),
  KEY `fk_swayam_verifier` (`verified_by`),
  CONSTRAINT `fk_swayam_doc` FOREIGN KEY (`document_id`) REFERENCES `student_documents` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_swayam_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_swayam_verifier` FOREIGN KEY (`verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `swayam_certificates` (`id`, `student_id`, `platform`, `course_name`, `course_id`, `course_duration`, `enrollment_date`, `completion_date`, `score_or_grade`, `certificate_number`, `document_id`, `semester`, `academic_year`, `verification_status`, `verified_by`, `verification_date`, `remarks`, `created_at`, `updated_at`, `deleted_at`) VALUES (1, 1, 'NPTEL', 'Cloud Computing', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1, '2025-2026', 'Verified', 5, '2026-12-02 21:16:40', 'Good', '2026-12-02 21:16:40', '2026-12-02 21:16:40', NULL);

DROP TABLE IF EXISTS `system_settings`;
CREATE TABLE `system_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `setting_value` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_key` (`setting_key`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (1, 'current_academic_year', '2025-2026', 'Current active academic year', '2026-12-02 20:08:44', '2026-12-02 20:08:44');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (2, 'system_name', 'Mentor-Mentee Management System', 'Application display name', '2026-12-02 20:08:44', '2026-12-02 20:08:44');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (3, 'department_name', 'Department of Computer Science', 'Department title', '2026-12-02 20:08:44', '2026-12-02 20:08:44');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (4, 'min_attendance_threshold', '75', 'Minimum attendance percentage before triggering low-attendance alert', '2026-12-02 21:04:01', '2026-12-02 21:04:01');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (5, 'low_cgpa_threshold', '6.0', 'Minimum CGPA before triggering academic support alert', '2026-12-02 21:04:01', '2026-12-02 21:04:01');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (6, 'low_internal_marks_threshold', '25', 'Minimum internal marks before triggering academic alert', '2026-12-02 21:04:01', '2026-12-02 21:04:01');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (7, 'max_arrear_alert_threshold', '1', 'Arrear count at or above which academic support alert is triggered', '2026-12-02 21:04:01', '2026-12-02 21:04:01');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (8, 'backup_schedule_cron', '0 2 * * *', 'Daily automated backup schedule (2:00 AM)', '2026-12-02 21:04:01', '2026-12-02 21:04:01');
INSERT INTO `system_settings` (`id`, `setting_key`, `setting_value`, `description`, `created_at`, `updated_at`) VALUES (9, 'backup_retention_days', '30', 'Number of days to retain automated database backups', '2026-12-02 21:04:01', '2026-12-02 21:04:01');

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Active','Inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'Active',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  `must_change_password` tinyint(1) NOT NULL DEFAULT '0',
  `password_changed_at` datetime DEFAULT NULL,
  `reset_token_hash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_token_expires` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `department_id` int DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_user_email` (`email`),
  KEY `idx_user_role` (`role_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (1, 1, 'admin@department.edu', '$2a$10$T.D80UbDBzAfU4Y72gdabul7cow70LYpy3r4VPFNRLY7Uw2rGtuUK', 'Active', '2026-12-02 20:08:44', '2026-12-02 20:08:44', NULL, 0, NULL, NULL, NULL, NULL, 1);
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (2, 1, 'test_admin_1796226398986@edu.in', '$2a$10$6NmaEioWCYtcZGVWlBkhPOQE7DJZpMQDivEvgVsWDLRCzELOQcSqe', 'Active', '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, 0, NULL, NULL, NULL, '2026-12-02 21:16:39', 1);
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (3, 4, 'test_hod_1796226398986@edu.in', '$2a$10$6NmaEioWCYtcZGVWlBkhPOQE7DJZpMQDivEvgVsWDLRCzELOQcSqe', 'Active', '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, 0, NULL, NULL, NULL, '2026-12-02 21:16:39', 1);
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (4, 5, 'test_coord_1796226398986@edu.in', '$2a$10$6NmaEioWCYtcZGVWlBkhPOQE7DJZpMQDivEvgVsWDLRCzELOQcSqe', 'Active', '2026-12-02 21:16:39', '2026-12-02 21:16:40', NULL, 0, NULL, NULL, NULL, '2026-12-02 21:16:40', 1);
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (5, 2, 'test_m1_1796226398986@edu.in', '$2a$10$6NmaEioWCYtcZGVWlBkhPOQE7DJZpMQDivEvgVsWDLRCzELOQcSqe', 'Active', '2026-12-02 21:16:39', '2026-12-02 21:16:40', NULL, 0, NULL, NULL, NULL, '2026-12-02 21:16:40', 1);
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (6, 2, 'test_m2_1796226398986@edu.in', '$2a$10$6NmaEioWCYtcZGVWlBkhPOQE7DJZpMQDivEvgVsWDLRCzELOQcSqe', 'Active', '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, 0, NULL, NULL, NULL, NULL, 1);
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (7, 3, 'test_s1_1796226398986@edu.in', '$2a$10$6NmaEioWCYtcZGVWlBkhPOQE7DJZpMQDivEvgVsWDLRCzELOQcSqe', 'Active', '2026-12-02 21:16:39', '2026-12-02 21:16:40', NULL, 0, NULL, NULL, NULL, '2026-12-02 21:16:40', 1);
INSERT INTO `users` (`id`, `role_id`, `email`, `password_hash`, `status`, `created_at`, `updated_at`, `deleted_at`, `must_change_password`, `password_changed_at`, `reset_token_hash`, `reset_token_expires`, `last_login_at`, `department_id`) VALUES (8, 3, 'test_s2_1796226398986@edu.in', '$2a$10$6NmaEioWCYtcZGVWlBkhPOQE7DJZpMQDivEvgVsWDLRCzELOQcSqe', 'Active', '2026-12-02 21:16:39', '2026-12-02 21:16:39', NULL, 0, NULL, NULL, NULL, NULL, 1);

SET FOREIGN_KEY_CHECKS = 1;