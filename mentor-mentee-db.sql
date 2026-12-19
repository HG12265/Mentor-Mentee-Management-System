-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: mentor_mentee_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 21:06:25',NULL,NULL,NULL,NULL),(2,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_admin_1796226398986@edu.in\"}}','::1','node','2026-12-02 21:16:39',NULL,NULL,NULL,NULL),(3,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_hod_1796226398986@edu.in\"}}','::1','node','2026-12-02 21:16:39',NULL,NULL,NULL,NULL),(4,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_coord_1796226398986@edu.in\"}}','::1','node','2026-12-02 21:16:40',NULL,NULL,NULL,NULL),(5,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_m1_1796226398986@edu.in\"}}','::1','node','2026-12-02 21:16:40',NULL,NULL,NULL,NULL),(6,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"test_s1_1796226398986@edu.in\"}}','::1','node','2026-12-02 21:16:40',NULL,NULL,NULL,NULL),(7,NULL,'CONFIDENTIAL_NOTE_CREATED','COUNSELLING','Recorded confidential counselling follow-up for student #1 (content omitted for privacy)','::1','node','2026-12-02 21:16:40','CONFIDENTIAL_NOTE','1',NULL,NULL),(8,NULL,'CERTIFICATE_SUBMITTED','CERTIFICATES','Submitted certificate for \"Cloud Computing\"','::1','node','2026-12-02 21:16:40','SWAYAM_CERTIFICATE','1',NULL,'{\"platform\":\"NPTEL\",\"courseName\":\"Cloud Computing\"}'),(9,NULL,'CERTIFICATE_VERIFIED','CERTIFICATES','Certificate #1 Verified','::1','node','2026-12-02 21:16:40','SWAYAM_CERTIFICATE','1','Pending Verification','Verified'),(10,NULL,'STUDENT_REQUEST_CREATED','REQUESTS','Submitted request \"Lab Access\"','::1','node','2026-12-02 21:16:40','STUDENT_REQUEST','1',NULL,NULL),(11,NULL,'STUDENT_REQUEST_RESOLVED','REQUESTS','Updated request #1 to Resolved','::1','node','2026-12-02 21:16:40','STUDENT_REQUEST','1','Open','Resolved'),(12,NULL,'REPORT_CREATED','REPORTS','Created mentoring report RPT-2025-2026-00566 (Submitted)','::1','node','2026-12-02 21:16:40','MENTORING_REPORT','1',NULL,'{\"reportCode\":\"RPT-2025-2026-00566\",\"status\":\"Submitted\"}'),(13,NULL,'REPORT_VERIFIED','REPORTS','Coordinator action \"verify\" on report #1','::1','node','2026-12-02 21:16:40','MENTORING_REPORT','1','Submitted','Verified'),(14,NULL,'REPORT_APPROVED','REPORTS','HOD action \"approve\" on report #1','::1','node','2026-12-02 21:16:40','MENTORING_REPORT','1','Verified','Approved'),(15,NULL,'REPORT_AMENDMENT_CREATED','REPORTS','Created amendment v2 for RPT-2025-2026-00566','::1','node','2026-12-02 21:16:40','MENTORING_REPORT','2',NULL,NULL),(16,NULL,'DATABASE_BACKUP_CREATED','BACKUPS','Manual database backup \"mentor_mentee_backup_2026-12-02T15-46-40-716Z.sql\" (55515 bytes)','::1','node','2026-12-02 21:16:40','BACKUP','1',NULL,NULL),(17,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 21:29:58',NULL,NULL,NULL,NULL),(18,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 21:31:20',NULL,NULL,NULL,NULL),(19,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 21:31:26',NULL,NULL,NULL,NULL),(20,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 21:54:46',NULL,NULL,NULL,NULL),(21,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:10:20',NULL,NULL,NULL,NULL),(22,1,'MENTOR_CREATE','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors\",\"body\":{\"firstName\":\"Sam\",\"lastName\":\"B\",\"email\":\"bsam53888@gmail.com\",\"designation\":\"Professor\",\"phone\":\"9876543210\",\"profileImageUrl\":\"\",\"isHod\":true}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:11:19',NULL,NULL,NULL,NULL),(23,1,'MENTOR_CREATE','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors\",\"body\":{\"firstName\":\"Gowtham\",\"lastName\":\"g\",\"email\":\"gowtham114411@gmail.com\",\"designation\":\"Assistant Professor\",\"phone\":\"9876543210\",\"profileImageUrl\":\"\",\"isHod\":false}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:12:09',NULL,NULL,NULL,NULL),(24,1,'STUDENT_BULK_IMPORT','STUDENTS','{\"method\":\"POST\",\"url\":\"/api/v1/students/bulk-import\",\"body\":{\"students\":[{\"Register Number\":\"U25PG507CAP021\",\"Email Address\":\"sam@periyaruniversity.ac.in\",\"First Name\":\"Sam\",\"Last Name\":\"B\",\"Batch Year\":\"2025-2027\",\"Current Semester\":4,\"Course\":\"MCA\",\"Blood Group\":\"O+\",\"Father\'s Name\":\"Rajesh Sharma\",\"Mother\'s Name\":\"Sunita Sharma\",\"Student Phone Number\":\"9876543210\",\"Parent / Guardian Contact Number\":\"9876501234\",\"Residential Address\":\"123 University Campus Road, Salem - 636011\",\"profileImageUrl\":null},{\"Register Number\":\"U25PG507CAP022\",\"Email Address\":\"gowtham@periyaruniversity.ac.in\",\"First Name\":\"Gowtham\",\"Last Name\":\"G\",\"Batch Year\":\"2025-2027\",\"Current Semester\":4,\"Course\":\"MCA\",\"Blood Group\":\"B+\",\"Father\'s Name\":\"Rajan M\",\"Mother\'s Name\":\"Lakshmi R\",\"Student Phone Number\":\"9123456789\",\"Parent / Guardian Contact Number\":\"9123409876\",\"Residential Address\":\"45 College Road, Salem - 636007\",\"profileImageUrl\":null},{\"Register Number\":\"U25PG507CAP023\",\"Email Address\":\"gowtham@periyaruniversity.ac.in\",\"First Name\":\"Gowtham\",\"Last Name\":\"G\",\"Batch Year\":\"2025-2028\",\"Current Semester\":5,\"Course\":\"MCA\",\"Blood Group\":\"B+\",\"Father\'s Name\":\"Rajan M\",\"Mother\'s Name\":\"Lakshmi R\",\"Student Phone Number\":\"9123456789\",\"Parent / Guardian Contact Number\":\"9123409876\",\"Residential Address\":\"46 College Road, Salem - 636007\",\"profileImageUrl\":null}]}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:32:16',NULL,NULL,NULL,NULL),(25,1,'UPDATE_PERSONAL_DETAILS','STUDENTS','{\"method\":\"PUT\",\"url\":\"/api/v1/students/3/personal\",\"body\":{\"course\":\"MCA\",\"firstName\":\"Sam\",\"lastName\":\"B\",\"email\":\"sam@periyaruniversity.ac.in\",\"phone\":\"9876543210\",\"parentPhone\":\"9876501234\",\"fatherName\":\"Dad\",\"motherName\":\"Mom\",\"bloodGroup\":\"O+\",\"address\":\"123 University Campus Road, Salem - 636011\",\"profileImageUrl\":\"\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:32:49',NULL,NULL,NULL,NULL),(26,1,'UPDATE_PERSONAL_DETAILS','STUDENTS','{\"method\":\"PUT\",\"url\":\"/api/v1/students/3/personal\",\"body\":{\"course\":\"MCA\",\"firstName\":\"Sam\",\"lastName\":\"B\",\"email\":\"sam@periyaruniversity.ac.in\",\"phone\":\"9876543210\",\"parentPhone\":\"9876501234\",\"fatherName\":\"Dad\",\"motherName\":\"Mom\",\"bloodGroup\":\"O+\",\"address\":\"123 University Campus Road, Salem - 636011\",\"profileImageUrl\":\"\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:33:35',NULL,NULL,NULL,NULL),(27,1,'STUDENT_DELETE','STUDENTS','{\"method\":\"DELETE\",\"url\":\"/api/v1/students/3\",\"body\":{}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:39:41',NULL,NULL,NULL,NULL),(28,1,'STUDENT_DELETE','STUDENTS','{\"method\":\"DELETE\",\"url\":\"/api/v1/students/4\",\"body\":{}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:39:43',NULL,NULL,NULL,NULL),(29,1,'STUDENT_BULK_IMPORT','STUDENTS','{\"method\":\"POST\",\"url\":\"/api/v1/students/bulk-import\",\"body\":{\"students\":[{\"Register Number\":\"U25PG507CAP021\",\"Email Address\":\"anand.s@periyar.edu\",\"First Name\":\"Anand\",\"Last Name\":\"Sharma\",\"Batch Year\":\"2025-2027\",\"Current Semester\":4,\"Blood Group\":\"O+\",\"Father\'s Name\":\"Rajesh Sharma\",\"Mother\'s Name\":\"Sunita Sharma\",\"Student Phone Number\":\"9876543210\",\"Parent / Guardian Contact Number\":\"9876501234\",\"Residential Address\":\"123 University Campus Road, Salem - 636011\",\"profileImageUrl\":null},{\"Register Number\":\"U25PG507CAP022\",\"Email Address\":\"kavitha.r@periyar.edu\",\"First Name\":\"Kavitha\",\"Last Name\":\"Rajan\",\"Batch Year\":\"2025-2027\",\"Current Semester\":4,\"Blood Group\":\"B+\",\"Father\'s Name\":\"Rajan M\",\"Mother\'s Name\":\"Lakshmi R\",\"Student Phone Number\":\"9123456789\",\"Parent / Guardian Contact Number\":\"9123409876\",\"Residential Address\":\"45 College Road, Salem - 636007\",\"profileImageUrl\":null},{\"Register Number\":\"U25PG507CAP023\",\"Email Address\":\"kavitha.r@periyar.edu\",\"First Name\":\"Kavitha\",\"Last Name\":\"Rajan\",\"Batch Year\":\"2025-2028\",\"Current Semester\":4,\"Blood Group\":\"B+\",\"Father\'s Name\":\"Rajan M\",\"Mother\'s Name\":\"Lakshmi R\",\"Student Phone Number\":\"9123456789\",\"Parent / Guardian Contact Number\":\"9123409876\",\"Residential Address\":\"46 College Road, Salem - 636007\",\"profileImageUrl\":null}],\"departmentId\":1,\"courseId\":1}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:41:45',NULL,NULL,NULL,NULL),(30,1,'MENTEE_ASSIGNMENT','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors/assign\",\"body\":{\"mentorId\":3,\"studentIds\":[5],\"academicYear\":\"2025-2026\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:42:04',NULL,NULL,NULL,NULL),(31,1,'MENTEE_ASSIGNMENT','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors/assign\",\"body\":{\"mentorId\":4,\"studentIds\":[6],\"academicYear\":\"2025-2026\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:42:09',NULL,NULL,NULL,NULL),(32,1,'UPDATE_MENTOR','MENTORS','{\"method\":\"PUT\",\"url\":\"/api/v1/mentors/4\",\"body\":{\"firstName\":\"Gowtham\",\"lastName\":\"g\",\"designation\":\"Assistant Professor\",\"phone\":\"9876543210\",\"profileImageUrl\":null,\"departmentId\":1,\"isHod\":true}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:42:23',NULL,NULL,NULL,NULL),(33,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:43:47',NULL,NULL,NULL,NULL),(34,1,'DELETE_MENTOR','MENTORS','{\"method\":\"DELETE\",\"url\":\"/api/v1/mentors/3\",\"body\":{}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:44:09',NULL,NULL,NULL,NULL),(35,1,'DELETE_MENTOR','MENTORS','{\"method\":\"DELETE\",\"url\":\"/api/v1/mentors/4\",\"body\":{}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:44:11',NULL,NULL,NULL,NULL),(36,1,'MENTOR_CREATE','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors\",\"body\":{\"firstName\":\"Sam\",\"lastName\":\"B\",\"email\":\"bsam5388@gmail.com\",\"designation\":\"Assistant Professor\",\"phone\":\"9876543210\",\"profileImageUrl\":\"\",\"departmentId\":1,\"isHod\":true}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:45:05',NULL,NULL,NULL,NULL),(37,1,'MENTOR_CREATE','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors\",\"body\":{\"firstName\":\"Gowthham\",\"lastName\":\"G\",\"email\":\"ggowtham114411@gmail.com\",\"designation\":\"Assistant Professor\",\"phone\":\"9876543210\",\"profileImageUrl\":\"\",\"isHod\":false,\"departmentId\":1}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:45:57',NULL,NULL,NULL,NULL),(38,1,'MENTEE_ASSIGNMENT','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors/assign\",\"body\":{\"mentorId\":5,\"studentIds\":[5],\"academicYear\":\"2025-2026\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:46:07',NULL,NULL,NULL,NULL),(39,1,'MENTEE_ASSIGNMENT','MENTORS','{\"method\":\"POST\",\"url\":\"/api/v1/mentors/assign\",\"body\":{\"mentorId\":6,\"studentIds\":[6],\"academicYear\":\"2025-2026\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:46:10',NULL,NULL,NULL,NULL),(40,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"bsam5388@gmail.com\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:47:33',NULL,NULL,NULL,NULL),(41,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"bsam5388@gmail.com\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:50:51',NULL,NULL,NULL,NULL),(42,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"anand.s@periyar.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 22:53:20',NULL,NULL,NULL,NULL),(43,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"bsam5388@gmail.com\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 23:05:09',NULL,NULL,NULL,NULL),(44,19,'GALLEY_MARKS_UPLOAD','REPORTS','{\"method\":\"POST\",\"url\":\"/api/v1/reports/galley-upload\",\"body\":{\"semesterNo\":1,\"rows\":[{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1C01\",\"int_mark\":23,\"int_max\":25,\"ext_mark\":\" 58\",\"ext_max\":75,\"total\":81,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1C02\",\"int_mark\":24,\"int_max\":25,\"ext_mark\":\" 65\",\"ext_max\":75,\"total\":89,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1C03\",\"int_mark\":23,\"int_max\":25,\"ext_mark\":\" 71\",\"ext_max\":75,\"total\":94,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1E01\",\"int_mark\":20,\"int_max\":25,\"ext_mark\":\" 63\",\"ext_max\":75,\"total\":83,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1E02\",\"int_mark\":37,\"int_max\":40,\"ext_mark\":\" 58\",\"ext_max\":60,\"total\":95,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1L01\",\"int_mark\":35,\"int_max\":40,\"ext_mark\":\" 55\",\"ext_max\":60,\"total\":90,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1L02\",\"int_mark\":38,\"int_max\":40,\"ext_mark\":\" 60\",\"ext_max\":60,\"total\":98,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1L03\",\"int_mark\":35,\"int_max\":40,\"ext_mark\":\" 56\",\"ext_max\":60,\"total\":91,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"},{\"colcode\":\"507\",\"degree\":\"COA\",\"reg_no\":\"U25PG507CAP021\",\"name\":\"SAM B\",\"p_code\":\"23UPCSC1S01\",\"int_mark\":97,\"int_max\":100,\"ext_mark\":\"  0\",\"ext_max\":0,\"total\":97,\"total_max\":100,\"result\":\"PASS\",\"YEAR\":\"NOV\'25\"}]}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-02 23:10:59',NULL,NULL,NULL,NULL),(45,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 12:42:05',NULL,NULL,NULL,NULL),(46,1,'GENERATE_MENTEE_PDF','REPORTS','{\"method\":\"GET\",\"url\":\"/api/v1/reports/mentee-pdf/5\",\"body\":{}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 12:43:51',NULL,NULL,NULL,NULL),(47,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 15:15:18',NULL,NULL,NULL,NULL),(48,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 15:32:29',NULL,NULL,NULL,NULL),(49,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:28:06',NULL,NULL,NULL,NULL),(50,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:36:15',NULL,NULL,NULL,NULL),(51,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"anand.s@periyar.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:36:36',NULL,NULL,NULL,NULL),(52,15,'SUBMIT_ACHIEVEMENT','ACHIEVEMENTS','{\"method\":\"POST\",\"url\":\"/api/v1/achievements\",\"body\":{\"title\":\"The JOy Of Computing in PPythin\",\"category\":\"SWAYAM\",\"eventDate\":\"2025-12-06\",\"achievementLevel\":\"National\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:40:00',NULL,NULL,NULL,NULL),(53,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:40:15',NULL,NULL,NULL,NULL),(54,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"bsam5388@gmail.com\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:40:33',NULL,NULL,NULL,NULL),(55,19,'VERIFY_ACHIEVEMENT','ACHIEVEMENTS','{\"method\":\"PUT\",\"url\":\"/api/v1/achievements/1/verify\",\"body\":{\"status\":\"Approved\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:40:39',NULL,NULL,NULL,NULL),(56,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:41:05',NULL,NULL,NULL,NULL),(57,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"kavitha.r@periyar.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:41:16',NULL,NULL,NULL,NULL),(58,16,'SUBMIT_ACHIEVEMENT','ACHIEVEMENTS','{\"method\":\"POST\",\"url\":\"/api/v1/achievements\",\"body\":{\"title\":\"Sample\",\"category\":\"SWAYAM\",\"eventDate\":\"2026-12-06\",\"achievementLevel\":\"National\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:41:33',NULL,NULL,NULL,NULL),(59,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:41:39',NULL,NULL,NULL,NULL),(60,1,'VERIFY_ACHIEVEMENT','ACHIEVEMENTS','{\"method\":\"PUT\",\"url\":\"/api/v1/achievements/2/verify\",\"body\":{\"status\":\"Approved\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:41:44',NULL,NULL,NULL,NULL),(61,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"anand.s@periyar.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:43:58',NULL,NULL,NULL,NULL),(62,15,'SUBMIT_ACHIEVEMENT','ACHIEVEMENTS','{\"method\":\"POST\",\"url\":\"/api/v1/achievements\",\"body\":{\"title\":\"ADPPP\",\"category\":\"Certification\",\"eventDate\":\"2020-12-06\",\"achievementLevel\":\"State\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:44:33',NULL,NULL,NULL,NULL),(63,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"admin@department.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:44:38',NULL,NULL,NULL,NULL),(64,1,'VERIFY_ACHIEVEMENT','ACHIEVEMENTS','{\"method\":\"PUT\",\"url\":\"/api/v1/achievements/3/verify\",\"body\":{\"status\":\"Approved\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:44:44',NULL,NULL,NULL,NULL),(65,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"bsam5388@gmail.com\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:46:20',NULL,NULL,NULL,NULL),(66,19,'GENERATE_MENTEE_PDF','REPORTS','{\"method\":\"GET\",\"url\":\"/api/v1/reports/mentee-pdf/5\",\"body\":{}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 22:48:17',NULL,NULL,NULL,NULL),(67,19,'SCHEDULE_MEETING','MEETINGS','{\"method\":\"POST\",\"url\":\"/api/v1/meetings\",\"body\":{\"title\":\"Samplee\",\"meetingType\":\"Offline\",\"meetingDate\":\"2026-12-06\",\"meetingTime\":\"10:30 AM\",\"duration\":\"30 mins\",\"venueOrLink\":\"Cabin\",\"agenda\":\"Project discussion\",\"studentIds\":[5]}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 23:03:07',NULL,NULL,NULL,NULL),(68,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"anand.s@periyar.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 23:03:16',NULL,NULL,NULL,NULL),(69,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"bsam5388@gmail.com\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 23:03:30',NULL,NULL,NULL,NULL),(70,19,'SCHEDULE_MEETING','MEETINGS','{\"method\":\"POST\",\"url\":\"/api/v1/meetings\",\"body\":{\"title\":\"sample online meet\",\"meetingType\":\"Online\",\"meetingDate\":\"2026-12-06\",\"meetingTime\":\"10:30 AM\",\"duration\":\"30 mins\",\"venueOrLink\":\"https://github.com/888SAM-B\",\"agenda\":\"Test project\",\"studentIds\":[5]}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 23:04:10',NULL,NULL,NULL,NULL),(71,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"anand.s@periyar.edu\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 23:04:15',NULL,NULL,NULL,NULL),(72,NULL,'USER_LOGIN','AUTH','{\"method\":\"POST\",\"url\":\"/api/v1/auth/login\",\"body\":{\"email\":\"bsam5388@gmail.com\"}}','::1','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36','2026-12-06 23:04:36',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `confidential_counselling_notes`
--

DROP TABLE IF EXISTS `confidential_counselling_notes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `confidential_counselling_notes`
--

LOCK TABLES `confidential_counselling_notes` WRITE;
/*!40000 ALTER TABLE `confidential_counselling_notes` DISABLE KEYS */;
/*!40000 ALTER TABLE `confidential_counselling_notes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `counselling_sessions`
--

DROP TABLE IF EXISTS `counselling_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `counselling_sessions`
--

LOCK TABLES `counselling_sessions` WRITE;
/*!40000 ALTER TABLE `counselling_sessions` DISABLE KEYS */;
/*!40000 ALTER TABLE `counselling_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `courses`
--

DROP TABLE IF EXISTS `courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `courses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `department_id` int NOT NULL,
  `code` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_dept_course_code` (`department_id`,`code`),
  KEY `idx_course_dept` (`department_id`),
  CONSTRAINT `courses_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `courses`
--

LOCK TABLES `courses` WRITE;
/*!40000 ALTER TABLE `courses` DISABLE KEYS */;
INSERT INTO `courses` VALUES (1,1,'MCA','Master of Computer Applications','2026-12-02 22:21:05','2026-12-02 22:21:05'),(2,1,'M.Sc CS','M.Sc Computer Science','2026-12-02 22:21:05','2026-12-02 22:21:05'),(3,1,'M.Sc DC','M.Sc Digital Communications','2026-12-02 22:21:05','2026-12-02 22:21:05');
/*!40000 ALTER TABLE `courses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `database_backups`
--

DROP TABLE IF EXISTS `database_backups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `database_backups`
--

LOCK TABLES `database_backups` WRITE;
/*!40000 ALTER TABLE `database_backups` DISABLE KEYS */;
INSERT INTO `database_backups` VALUES (1,'mentor_mentee_backup_2026-12-02T15-46-40-716Z.sql','c:\\Users\\SAM B\\Downloads\\mentor-mentee\\server\\private_storage\\backups\\mentor_mentee_backup_2026-12-02T15-46-40-716Z.sql',55515,'Manual','Success',NULL,'Created with Node SQL exporter','2026-12-02 21:16:40');
/*!40000 ALTER TABLE `database_backups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'CS','Department of Computer Science','2026-12-02 20:08:44','2026-12-02 20:08:44');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `digital_forms`
--

DROP TABLE IF EXISTS `digital_forms`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `digital_forms`
--

LOCK TABLES `digital_forms` WRITE;
/*!40000 ALTER TABLE `digital_forms` DISABLE KEYS */;
/*!40000 ALTER TABLE `digital_forms` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mentor_assignments`
--

DROP TABLE IF EXISTS `mentor_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mentor_assignments`
--

LOCK TABLES `mentor_assignments` WRITE;
/*!40000 ALTER TABLE `mentor_assignments` DISABLE KEYS */;
INSERT INTO `mentor_assignments` VALUES (3,3,5,'2025-2026',0,'2026-12-02 22:42:04','2026-12-02 22:44:09'),(4,4,6,'2025-2026',0,'2026-12-02 22:42:09','2026-12-02 22:44:11'),(5,5,5,'2025-2026',1,'2026-12-02 22:46:07','2026-12-02 22:46:07'),(6,6,6,'2025-2026',1,'2026-12-02 22:46:10','2026-12-02 22:46:10');
/*!40000 ALTER TABLE `mentor_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mentor_meeting_participants`
--

DROP TABLE IF EXISTS `mentor_meeting_participants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mentor_meeting_participants` (
  `id` int NOT NULL AUTO_INCREMENT,
  `meeting_id` int NOT NULL,
  `student_id` int NOT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_meeting_student` (`meeting_id`,`student_id`),
  KEY `idx_mmp_student` (`student_id`),
  CONSTRAINT `mentor_meeting_participants_ibfk_1` FOREIGN KEY (`meeting_id`) REFERENCES `mentor_meetings` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `mentor_meeting_participants_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mentor_meeting_participants`
--

LOCK TABLES `mentor_meeting_participants` WRITE;
/*!40000 ALTER TABLE `mentor_meeting_participants` DISABLE KEYS */;
INSERT INTO `mentor_meeting_participants` VALUES (1,1,5,0,'2026-12-06 23:03:07'),(2,2,5,0,'2026-12-06 23:04:10');
/*!40000 ALTER TABLE `mentor_meeting_participants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mentor_meetings`
--

DROP TABLE IF EXISTS `mentor_meetings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mentor_meetings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `mentor_id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `meeting_type` enum('Online','Offline') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Online',
  `meeting_date` date NOT NULL,
  `meeting_time` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT '30 mins',
  `venue_or_link` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `agenda` text COLLATE utf8mb4_unicode_ci,
  `status` enum('Scheduled','Completed','Cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'Scheduled',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_meeting_mentor` (`mentor_id`),
  CONSTRAINT `mentor_meetings_ibfk_1` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mentor_meetings`
--

LOCK TABLES `mentor_meetings` WRITE;
/*!40000 ALTER TABLE `mentor_meetings` DISABLE KEYS */;
INSERT INTO `mentor_meetings` VALUES (1,5,'Samplee','Offline','2026-12-06','10:30 AM','30 mins','Cabin','Project discussion','Scheduled','2026-12-06 23:03:07','2026-12-06 23:03:07'),(2,5,'sample online meet','Online','2026-12-06','10:30 AM','30 mins','https://github.com/888SAM-B','Test project','Scheduled','2026-12-06 23:04:10','2026-12-06 23:04:10');
/*!40000 ALTER TABLE `mentor_meetings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mentor_observations`
--

DROP TABLE IF EXISTS `mentor_observations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mentor_observations`
--

LOCK TABLES `mentor_observations` WRITE;
/*!40000 ALTER TABLE `mentor_observations` DISABLE KEYS */;
/*!40000 ALTER TABLE `mentor_observations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mentoring_documents`
--

DROP TABLE IF EXISTS `mentoring_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mentoring_documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `department_id` int DEFAULT '1',
  `student_id` int DEFAULT NULL,
  `mentor_id` int DEFAULT NULL,
  `uploaded_by_user_id` int NOT NULL,
  `uploaded_by_email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `doc_type` enum('Mentoring Document','Progress Report','Meeting Record','Mentor Recommendation') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Mentoring Document',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `semester_no` tinyint DEFAULT NULL,
  `academic_year` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT '2025-2026',
  `file_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_md_dept` (`department_id`),
  KEY `idx_md_student` (`student_id`),
  KEY `idx_md_mentor` (`mentor_id`),
  KEY `idx_md_type` (`doc_type`),
  CONSTRAINT `mentoring_documents_ibfk_1` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `mentoring_documents_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `mentoring_documents_ibfk_3` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mentoring_documents`
--

LOCK TABLES `mentoring_documents` WRITE;
/*!40000 ALTER TABLE `mentoring_documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `mentoring_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mentoring_reports`
--

DROP TABLE IF EXISTS `mentoring_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mentoring_reports`
--

LOCK TABLES `mentoring_reports` WRITE;
/*!40000 ALTER TABLE `mentoring_reports` DISABLE KEYS */;
/*!40000 ALTER TABLE `mentoring_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mentors`
--

DROP TABLE IF EXISTS `mentors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
  `is_hod` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `employee_id` (`employee_id`),
  KEY `department_id` (`department_id`),
  KEY `idx_mentor_employee_id` (`employee_id`),
  CONSTRAINT `mentors_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `mentors_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mentors`
--

LOCK TABLES `mentors` WRITE;
/*!40000 ALTER TABLE `mentors` DISABLE KEYS */;
INSERT INTO `mentors` VALUES (3,10,1,'FAC-679854','Sam','B','Professor','9876543210','2026-12-02 22:11:19','2026-12-02 22:44:09','2026-12-02 22:44:09',NULL,0),(4,11,1,'FAC-729754','Gowtham','g','Assistant Professor','9876543210','2026-12-02 22:12:09','2026-12-02 22:44:11','2026-12-02 22:44:11',NULL,1),(5,19,1,'FAC-705472','Sam','B','Assistant Professor','9876543210','2026-12-02 22:45:05','2026-12-02 22:45:05',NULL,NULL,1),(6,21,1,'FAC-757663','Gowthham','G','Assistant Professor','9876543210','2026-12-02 22:45:57','2026-12-02 22:45:57',NULL,NULL,0);
/*!40000 ALTER TABLE `mentors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `psychology_bookings`
--

DROP TABLE IF EXISTS `psychology_bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `psychology_bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `psychology_staff_id` int NOT NULL,
  `student_id` int NOT NULL,
  `mentor_id` int DEFAULT NULL,
  `booking_date` date NOT NULL,
  `time_slot` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci,
  `status` enum('Scheduled','Completed','Cancelled') COLLATE utf8mb4_unicode_ci DEFAULT 'Scheduled',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_pb_staff_date` (`psychology_staff_id`,`booking_date`,`time_slot`),
  KEY `idx_pb_student` (`student_id`),
  KEY `idx_pb_mentor` (`mentor_id`),
  CONSTRAINT `psychology_bookings_ibfk_1` FOREIGN KEY (`psychology_staff_id`) REFERENCES `psychology_staff` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `psychology_bookings_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `psychology_bookings_ibfk_3` FOREIGN KEY (`mentor_id`) REFERENCES `mentors` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `psychology_bookings`
--

LOCK TABLES `psychology_bookings` WRITE;
/*!40000 ALTER TABLE `psychology_bookings` DISABLE KEYS */;
/*!40000 ALTER TABLE `psychology_bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `psychology_staff`
--

DROP TABLE IF EXISTS `psychology_staff`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `psychology_staff` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `designation` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT 'Psychology Counsellor',
  `specialization` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('Active','Inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'Active',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `psychology_staff`
--

LOCK TABLES `psychology_staff` WRITE;
/*!40000 ALTER TABLE `psychology_staff` DISABLE KEYS */;
/*!40000 ALTER TABLE `psychology_staff` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `report_approval_history`
--

DROP TABLE IF EXISTS `report_approval_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `report_approval_history`
--

LOCK TABLES `report_approval_history` WRITE;
/*!40000 ALTER TABLE `report_approval_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `report_approval_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Admin','System Administrator / Head of Department','2026-12-02 20:08:44','2026-12-02 20:08:44'),(2,'Mentor','Faculty Mentor','2026-12-02 20:08:44','2026-12-02 20:08:44'),(3,'Student','Student Mentee','2026-12-02 20:08:44','2026-12-02 20:08:44'),(4,'Dept HOD','Department Head - Manages all details of their assigned department','2026-12-02 21:03:58','2026-12-02 21:51:20'),(5,'Coordinator','Department Coordinator - Verifies mentor reports and monitors mentoring','2026-12-02 21:03:58','2026-12-06 13:35:49');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_academic_marks`
--

DROP TABLE IF EXISTS `student_academic_marks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_academic_marks`
--

LOCK TABLES `student_academic_marks` WRITE;
/*!40000 ALTER TABLE `student_academic_marks` DISABLE KEYS */;
INSERT INTO `student_academic_marks` VALUES (1,5,1,NULL,NULL,NULL,'O',9.09,90.89,0,NULL,'2026-12-02 23:10:58','2026-12-02 23:10:58');
/*!40000 ALTER TABLE `student_academic_marks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_achievements`
--

DROP TABLE IF EXISTS `student_achievements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_achievements` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` enum('Technical','Sports','Cultural','Academic','Certification','Hackathon','SWAYAM') COLLATE utf8mb4_unicode_ci NOT NULL,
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_achievements`
--

LOCK TABLES `student_achievements` WRITE;
/*!40000 ALTER TABLE `student_achievements` DISABLE KEYS */;
INSERT INTO `student_achievements` VALUES (1,5,'The JOy Of Computing in PPythin','SWAYAM','2025-12-06','National','/uploads/achievements/certificate-1796577000561-244618626.pdf','Approved',NULL,'2026-12-06 22:40:00','2026-12-06 22:40:39',NULL),(2,6,'Sample','SWAYAM','2026-12-06','National','/uploads/achievements/certificate-1796577093836-491072407.pdf','Approved',NULL,'2026-12-06 22:41:33','2026-12-06 22:41:44',NULL),(3,5,'ADPPP','Certification','2020-12-06','State','/uploads/achievements/certificate-1796577273477-613739344.pdf','Approved',NULL,'2026-12-06 22:44:33','2026-12-06 22:44:44',NULL);
/*!40000 ALTER TABLE `student_achievements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_assignments_projects`
--

DROP TABLE IF EXISTS `student_assignments_projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_assignments_projects`
--

LOCK TABLES `student_assignments_projects` WRITE;
/*!40000 ALTER TABLE `student_assignments_projects` DISABLE KEYS */;
/*!40000 ALTER TABLE `student_assignments_projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_attendance`
--

DROP TABLE IF EXISTS `student_attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_attendance`
--

LOCK TABLES `student_attendance` WRITE;
/*!40000 ALTER TABLE `student_attendance` DISABLE KEYS */;
/*!40000 ALTER TABLE `student_attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_change_logs`
--

DROP TABLE IF EXISTS `student_change_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_change_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `changed_by_user_id` int DEFAULT NULL,
  `changed_by_email` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `changed_by_role` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `change_type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `changed_fields` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `summary` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_scl_student` (`student_id`),
  KEY `idx_scl_user` (`changed_by_user_id`),
  KEY `idx_scl_created` (`created_at`),
  CONSTRAINT `student_change_logs_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `student_change_logs_ibfk_2` FOREIGN KEY (`changed_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_change_logs`
--

LOCK TABLES `student_change_logs` WRITE;
/*!40000 ALTER TABLE `student_change_logs` DISABLE KEYS */;
INSERT INTO `student_change_logs` VALUES (4,5,1,'admin@department.edu','Admin','CREATE','{\"register_number\":\"U25PG507CAP021\",\"first_name\":\"Anand\",\"email\":\"anand.s@periyar.edu\",\"batch_year\":\"2025-2027\",\"current_semester\":4,\"course\":\"MCA\"}','Bulk imported student U25PG507CAP021','2026-12-02 22:41:45'),(5,6,1,'admin@department.edu','Admin','CREATE','{\"register_number\":\"U25PG507CAP022\",\"first_name\":\"Kavitha\",\"email\":\"kavitha.r@periyar.edu\",\"batch_year\":\"2025-2027\",\"current_semester\":4,\"course\":\"MCA\"}','Bulk imported student U25PG507CAP022','2026-12-02 22:41:45');
/*!40000 ALTER TABLE `student_change_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_documents`
--

DROP TABLE IF EXISTS `student_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_documents`
--

LOCK TABLES `student_documents` WRITE;
/*!40000 ALTER TABLE `student_documents` DISABLE KEYS */;
/*!40000 ALTER TABLE `student_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_placements`
--

DROP TABLE IF EXISTS `student_placements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_placements`
--

LOCK TABLES `student_placements` WRITE;
/*!40000 ALTER TABLE `student_placements` DISABLE KEYS */;
/*!40000 ALTER TABLE `student_placements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_requests`
--

DROP TABLE IF EXISTS `student_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_requests`
--

LOCK TABLES `student_requests` WRITE;
/*!40000 ALTER TABLE `student_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `student_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_subject_attendance`
--

DROP TABLE IF EXISTS `student_subject_attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_subject_attendance`
--

LOCK TABLES `student_subject_attendance` WRITE;
/*!40000 ALTER TABLE `student_subject_attendance` DISABLE KEYS */;
/*!40000 ALTER TABLE `student_subject_attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_subject_marks`
--

DROP TABLE IF EXISTS `student_subject_marks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
  `paper_code` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `internal_max` decimal(5,2) DEFAULT NULL,
  `external_max` decimal(5,2) DEFAULT NULL,
  `total_max` decimal(5,2) DEFAULT NULL,
  `result` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `exam_year` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_student_subj_sem` (`student_id`,`semester_no`,`subject_code`),
  UNIQUE KEY `uq_student_sem_paper` (`student_id`,`semester_no`,`paper_code`),
  KEY `idx_ssm_student` (`student_id`),
  CONSTRAINT `fk_ssm_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_subject_marks`
--

LOCK TABLES `student_subject_marks` WRITE;
/*!40000 ALTER TABLE `student_subject_marks` DISABLE KEYS */;
INSERT INTO `student_subject_marks` VALUES (1,5,1,'2025-2026','23UPCSC1C01','23UPCSC1C01',23.00,58.00,81.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1C01',25.00,75.00,100.00,'PASS','NOV\'25'),(2,5,1,'2025-2026','23UPCSC1C02','23UPCSC1C02',24.00,65.00,89.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1C02',25.00,75.00,100.00,'PASS','NOV\'25'),(3,5,1,'2025-2026','23UPCSC1C03','23UPCSC1C03',23.00,71.00,94.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1C03',25.00,75.00,100.00,'PASS','NOV\'25'),(4,5,1,'2025-2026','23UPCSC1E01','23UPCSC1E01',20.00,63.00,83.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1E01',25.00,75.00,100.00,'PASS','NOV\'25'),(5,5,1,'2025-2026','23UPCSC1E02','23UPCSC1E02',37.00,58.00,95.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1E02',40.00,60.00,100.00,'PASS','NOV\'25'),(6,5,1,'2025-2026','23UPCSC1L01','23UPCSC1L01',35.00,55.00,90.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1L01',40.00,60.00,100.00,'PASS','NOV\'25'),(7,5,1,'2025-2026','23UPCSC1L02','23UPCSC1L02',38.00,60.00,98.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1L02',40.00,60.00,100.00,'PASS','NOV\'25'),(8,5,1,'2025-2026','23UPCSC1L03','23UPCSC1L03',35.00,56.00,91.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1L03',40.00,60.00,100.00,'PASS','NOV\'25'),(9,5,1,'2025-2026','23UPCSC1S01','23UPCSC1S01',97.00,0.00,97.00,100.00,'PASS',0,'2026-12-02 23:10:58','2026-12-02 23:10:58','23UPCSC1S01',100.00,0.00,100.00,'PASS','NOV\'25');
/*!40000 ALTER TABLE `student_subject_marks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
  `course_id` int DEFAULT NULL,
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
  KEY `idx_student_course` (`course_id`),
  CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `students_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `students_ibfk_3` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES (5,15,1,'U25PG507CAP021','U25PG507CAP021','Anand','Sharma','2025-2027',4,'A','Normal',NULL,'9876543210','9876501234','2026-12-02 22:41:45','2026-12-02 22:41:45',NULL,'anand.s@periyar.edu','O+','123 University Campus Road, Salem - 636011','Rajesh Sharma','Sunita Sharma',NULL,'MCA',NULL,NULL,NULL,NULL,'2025-2026',NULL,NULL,NULL,NULL,NULL,NULL,NULL),(6,16,1,'U25PG507CAP022','U25PG507CAP022','Kavitha','Rajan','2025-2027',4,'A','Normal',NULL,'9123456789','9123409876','2026-12-02 22:41:45','2026-12-02 22:41:45',NULL,'kavitha.r@periyar.edu','B+','45 College Road, Salem - 636007','Rajan M','Lakshmi R',NULL,'MCA',NULL,NULL,NULL,NULL,'2025-2026',NULL,NULL,NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `swayam_certificates`
--

DROP TABLE IF EXISTS `swayam_certificates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `swayam_certificates`
--

LOCK TABLES `swayam_certificates` WRITE;
/*!40000 ALTER TABLE `swayam_certificates` DISABLE KEYS */;
/*!40000 ALTER TABLE `swayam_certificates` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `system_settings`
--

LOCK TABLES `system_settings` WRITE;
/*!40000 ALTER TABLE `system_settings` DISABLE KEYS */;
INSERT INTO `system_settings` VALUES (1,'current_academic_year','2025-2026','Current active academic year','2026-12-02 20:08:44','2026-12-02 20:08:44'),(2,'system_name','Mentor-Mentee Management System','Application display name','2026-12-02 20:08:44','2026-12-02 20:08:44'),(3,'department_name','Department of Computer Science','Department title','2026-12-02 20:08:44','2026-12-02 20:08:44'),(4,'min_attendance_threshold','75','Minimum attendance percentage before triggering low-attendance alert','2026-12-02 21:04:01','2026-12-02 21:04:01'),(5,'low_cgpa_threshold','6.0','Minimum CGPA before triggering academic support alert','2026-12-02 21:04:01','2026-12-02 21:04:01'),(6,'low_internal_marks_threshold','25','Minimum internal marks before triggering academic alert','2026-12-02 21:04:01','2026-12-02 21:04:01'),(7,'max_arrear_alert_threshold','1','Arrear count at or above which academic support alert is triggered','2026-12-02 21:04:01','2026-12-02 21:04:01'),(8,'backup_schedule_cron','0 2 * * *','Daily automated backup schedule (2:00 AM)','2026-12-02 21:04:01','2026-12-02 21:04:01'),(9,'backup_retention_days','30','Number of days to retain automated database backups','2026-12-02 21:04:01','2026-12-02 21:04:01');
/*!40000 ALTER TABLE `system_settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,1,'admin@department.edu','$2a$10$T.D80UbDBzAfU4Y72gdabul7cow70LYpy3r4VPFNRLY7Uw2rGtuUK','Active','2026-12-02 20:08:44','2026-12-02 22:10:20',NULL,0,NULL,NULL,NULL,'2026-12-02 22:10:20',1),(9,4,'hod.cs@periyar.edu','$2a$10$gc6NbOqL9sE6ZgHrEtLgyu5aXmKO5jCFkfH228vBGkzBM18jf1LF6','Active','2026-12-02 21:51:21','2026-12-02 21:51:21',NULL,0,NULL,NULL,NULL,NULL,1),(10,2,'bsam53888@gmail.com','$2a$10$sbj6f4u4/T2oQ6TLWmWg4Ok1RvCscJq9hSK.R2qMk4emQ4F1m3TdC','Inactive','2026-12-02 22:11:19','2026-12-02 22:44:09','2026-12-02 22:44:09',0,NULL,NULL,NULL,NULL,1),(11,4,'gowtham114411@gmail.com','$2a$10$ZRUg0uO2Z8Ex4NXisjWwiugnqUN9v/O.3c7hHeblRn.xS91QRWHVS','Inactive','2026-12-02 22:12:09','2026-12-02 22:44:11','2026-12-02 22:44:11',0,NULL,NULL,NULL,NULL,1),(15,3,'anand.s@periyar.edu','$2a$10$5pYZawVCtt9MP3kn5BQBOejQt0xFAYC.lwUvCtornEhcrCUYvhiam','Active','2026-12-02 22:41:45','2026-12-02 22:41:45',NULL,0,NULL,NULL,NULL,NULL,1),(16,3,'kavitha.r@periyar.edu','$2a$10$5pYZawVCtt9MP3kn5BQBOejQt0xFAYC.lwUvCtornEhcrCUYvhiam','Active','2026-12-02 22:41:45','2026-12-02 22:41:45',NULL,0,NULL,NULL,NULL,NULL,1),(19,4,'bsam5388@gmail.com','$2a$10$vFjv5z7HQqDi6QEY/C3RwuJwraNs3Bsl2Q/NifoVLhZhuwO9rLNae','Active','2026-12-02 22:45:05','2026-12-02 22:45:05',NULL,0,NULL,NULL,NULL,NULL,1),(21,2,'ggowtham114411@gmail.com','$2a$10$wrQd5Mc0CajWNttnUJHHbe/Ec3IESO9qlZL0/Bovgp8qh8nPBuPYi','Active','2026-12-02 22:45:57','2026-12-02 22:45:57',NULL,0,NULL,NULL,NULL,NULL,1),(22,5,'coordinator.cs@periyar.edu','$2a$10$v/Yx2Bq00G0KzpQVTKKp5ejVbzBpnuPonFpPCXdQ6sjT9KKvDjbMe','Active','2026-12-06 13:35:49','2026-12-06 13:35:49',NULL,0,NULL,NULL,NULL,NULL,1);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-06 23:05:20
