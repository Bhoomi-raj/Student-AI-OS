-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: student_ai_os_v2
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `ai_conversations`
--

DROP TABLE IF EXISTS `ai_conversations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_conversations` (
  `conversation_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL DEFAULT 'New Conversation',
  `conversation_type` enum('general','academic','career','productivity','coding','study_planning') NOT NULL DEFAULT 'general',
  `model_name` varchar(150) DEFAULT NULL,
  `summary` text,
  `is_pinned` tinyint(1) NOT NULL DEFAULT '0',
  `is_archived` tinyint(1) NOT NULL DEFAULT '0',
  `last_message_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`conversation_id`),
  KEY `idx_user_conversations` (`user_id`,`last_message_at`),
  CONSTRAINT `ai_conversations_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_conversations`
--

LOCK TABLES `ai_conversations` WRITE;
/*!40000 ALTER TABLE `ai_conversations` DISABLE KEYS */;
INSERT INTO `ai_conversations` VALUES (1,1,'Placement Preparation Strategy','career','mock-model','Discussion about software engineering preparation',1,0,'2026-12-09 12:27:27','2026-12-09 12:23:51','2026-12-09 12:27:35'),(2,1,'Attendance Analysis','academic','mock-model','Analysis of current semester attendance',0,0,'2026-12-09 12:27:27','2026-12-09 12:23:51','2026-12-09 12:27:35'),(3,2,'Backend Development Guide','coding','mock-model','Discussion about FastAPI and backend development',1,0,'2026-12-09 12:27:27','2026-12-09 12:23:51','2026-12-09 12:27:35'),(4,3,'Machine Learning Study Plan','study_planning','mock-model','Personalized machine learning roadmap',0,0,'2026-12-09 12:27:27','2026-12-09 12:23:51','2026-12-09 12:27:35');
/*!40000 ALTER TABLE `ai_conversations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ai_messages`
--

DROP TABLE IF EXISTS `ai_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_messages` (
  `message_id` bigint NOT NULL AUTO_INCREMENT,
  `conversation_id` int NOT NULL,
  `role` enum('user','assistant','system','tool') NOT NULL,
  `content` longtext NOT NULL,
  `model_name` varchar(150) DEFAULT NULL,
  `token_count` int DEFAULT NULL,
  `response_time_ms` int DEFAULT NULL,
  `metadata` json DEFAULT NULL,
  `feedback` enum('positive','negative') DEFAULT NULL,
  `status` enum('pending','completed','failed') NOT NULL DEFAULT 'completed',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`message_id`),
  KEY `idx_conversation_messages` (`conversation_id`,`message_id`),
  CONSTRAINT `ai_messages_ibfk_1` FOREIGN KEY (`conversation_id`) REFERENCES `ai_conversations` (`conversation_id`) ON DELETE CASCADE,
  CONSTRAINT `ai_messages_chk_1` CHECK ((`token_count` >= 0)),
  CONSTRAINT `ai_messages_chk_2` CHECK ((`response_time_ms` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_messages`
--

LOCK TABLES `ai_messages` WRITE;
/*!40000 ALTER TABLE `ai_messages` DISABLE KEYS */;
INSERT INTO `ai_messages` VALUES (1,1,'user','How should I prepare for software engineering placements?',NULL,NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(2,1,'assistant','Focus on DSA, backend development, system design and interview preparation.','mock-model',NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(3,1,'user','Which skill should I prioritize next?',NULL,NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(4,1,'assistant','Prioritize FastAPI and system design based on your current skill gaps.','mock-model',NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(5,2,'user','Analyze my current attendance.',NULL,NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(6,2,'assistant','Your Cloud Computing attendance is 60 percent. Attend the next three consecutive lectures to reach 75 percent.','mock-model',NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(7,3,'user','How can I become a backend developer?',NULL,NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(8,3,'assistant','Learn Python, FastAPI, SQL, authentication, testing and deployment.','mock-model',NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(9,4,'user','Create a machine learning study plan.',NULL,NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27'),(10,4,'assistant','Start with Python, NumPy, Pandas and statistics before learning machine learning algorithms.','mock-model',NULL,NULL,NULL,NULL,'completed','2026-12-09 12:27:27','2026-12-09 12:27:27');
/*!40000 ALTER TABLE `ai_messages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ai_recommendations`
--

DROP TABLE IF EXISTS `ai_recommendations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `ai_recommendations` (
  `recommendation_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `recommendation_type` enum('academic','attendance','career','skill_gap','productivity','study_plan','resource','other') NOT NULL,
  `priority` enum('low','medium','high','critical') NOT NULL DEFAULT 'medium',
  `confidence_score` decimal(5,4) DEFAULT NULL,
  `context_data` json DEFAULT NULL,
  `status` enum('pending','accepted','rejected','completed','expired') NOT NULL DEFAULT 'pending',
  `feedback` text,
  `expires_at` datetime DEFAULT NULL,
  `responded_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`recommendation_id`),
  KEY `idx_user_recommendations` (`user_id`,`status`),
  CONSTRAINT `ai_recommendations_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `ai_recommendations_chk_1` CHECK ((`confidence_score` between 0 and 1))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ai_recommendations`
--

LOCK TABLES `ai_recommendations` WRITE;
/*!40000 ALTER TABLE `ai_recommendations` DISABLE KEYS */;
INSERT INTO `ai_recommendations` VALUES (1,1,'Improve Cloud Computing Attendance','Your attendance is 60 percent. Attend upcoming lectures.','attendance','critical',NULL,'{\"subject\": \"Cloud Computing\", \"attendance\": 60, \"required_attendance\": 75}','pending',NULL,'2026-12-20 23:59:00',NULL,NULL,'2026-12-09 12:23:30','2026-12-09 12:23:30'),(2,1,'Learn System Design','System design is a target skill with zero progress.','skill_gap','high',NULL,'{\"skill\": \"High Level Design\", \"current_progress\": 0}','pending',NULL,'2027-01-31 23:59:00',NULL,NULL,'2026-12-09 12:23:30','2026-12-09 12:23:30'),(3,2,'Improve DBMS Attendance','Attend more DBMS lectures to improve attendance.','attendance','high',NULL,'{\"subject\": \"DBMS\", \"attendance\": 60, \"required_attendance\": 75}','pending',NULL,'2026-12-20 23:59:00',NULL,NULL,'2026-12-09 12:23:30','2026-12-09 12:23:30'),(4,2,'Complete FastAPI Learning','Focus on authentication and REST API development.','career','high',NULL,'{\"skill\": \"FastAPI\", \"progress\": 20}','pending',NULL,'2027-01-31 23:59:00',NULL,NULL,'2026-12-09 12:23:30','2026-12-09 12:23:30'),(5,3,'Improve OOP Attendance','Your attendance is significantly below the target.','attendance','critical',NULL,'{\"subject\": \"OOP\", \"attendance\": 40, \"required_attendance\": 75}','pending',NULL,'2026-12-20 23:59:00',NULL,NULL,'2026-12-09 12:23:30','2026-12-09 12:23:30'),(6,3,'Practice Object Oriented Programming','Revise inheritance and polymorphism before examinations.','academic','high',NULL,'{\"subject\": \"OOP\", \"total_marks\": 50, \"marks_obtained\": 18}','pending',NULL,'2026-12-20 23:59:00',NULL,NULL,'2026-12-09 12:23:30','2026-12-09 12:23:30');
/*!40000 ALTER TABLE `ai_recommendations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `alembic_version`
--

DROP TABLE IF EXISTS `alembic_version`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `alembic_version` (
  `version_num` varchar(32) NOT NULL,
  PRIMARY KEY (`version_num`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `alembic_version`
--

LOCK TABLES `alembic_version` WRITE;
/*!40000 ALTER TABLE `alembic_version` DISABLE KEYS */;
/*!40000 ALTER TABLE `alembic_version` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assignments`
--

DROP TABLE IF EXISTS `assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assignments` (
  `assignment_id` int NOT NULL AUTO_INCREMENT,
  `subject_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `assigned_date` date NOT NULL,
  `deadline` datetime NOT NULL,
  `priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
  `status` enum('pending','in_progress','completed','submitted') NOT NULL DEFAULT 'pending',
  `submitted_at` datetime DEFAULT NULL,
  `total_marks` decimal(6,2) DEFAULT NULL,
  `marks_obtained` decimal(6,2) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`assignment_id`),
  KEY `idx_assignments_subject_status_deadline` (`subject_id`,`status`,`deadline`),
  CONSTRAINT `assignments_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`) ON DELETE CASCADE,
  CONSTRAINT `assignments_chk_1` CHECK ((`deadline` >= `assigned_date`)),
  CONSTRAINT `assignments_chk_2` CHECK ((`total_marks` > 0)),
  CONSTRAINT `assignments_chk_3` CHECK ((`marks_obtained` >= 0)),
  CONSTRAINT `assignments_chk_4` CHECK ((`marks_obtained` <= `total_marks`))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assignments`
--

LOCK TABLES `assignments` WRITE;
/*!40000 ALTER TABLE `assignments` DISABLE KEYS */;
INSERT INTO `assignments` VALUES (1,1,'Build an ANN Model','Implement an artificial neural network using Python','2026-12-01','2026-12-11 23:59:00','high','in_progress',NULL,20.00,NULL,'2026-12-09 12:20:58','2026-12-09 12:20:58'),(2,2,'Cloud Architecture Report','Compare AWS, Azure and Google Cloud','2026-12-01','2026-12-13 23:59:00','medium','pending',NULL,20.00,NULL,'2026-12-09 12:20:58','2026-12-09 12:20:58'),(3,3,'IoT Sensor Project','Design an IoT based monitoring system','2026-11-20','2026-12-05 23:59:00','high','submitted','2026-12-04 18:00:00',30.00,26.00,'2026-12-09 12:20:58','2026-12-09 12:20:58'),(4,7,'SQL Practice Assignment','Solve 50 SQL queries','2026-12-01','2026-12-12 23:59:00','high','in_progress',NULL,20.00,NULL,'2026-12-09 12:20:58','2026-12-09 12:20:58'),(5,8,'CPU Scheduling Algorithms','Implement FCFS, SJF and Round Robin','2026-11-20','2026-12-04 23:59:00','medium','submitted','2026-12-03 17:00:00',20.00,18.00,'2026-12-09 12:20:58','2026-12-09 12:20:58'),(6,13,'Graph Algorithms','Implement BFS, DFS and Dijkstra','2026-12-02','2026-12-14 23:59:00','high','pending',NULL,25.00,NULL,'2026-12-09 12:20:58','2026-12-09 12:20:58'),(7,14,'OOP Mini Project','Build a library management system','2026-12-01','2026-12-15 23:59:00','medium','in_progress',NULL,30.00,NULL,'2026-12-09 12:20:58','2026-12-09 12:20:58');
/*!40000 ALTER TABLE `assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `attendance_id` int NOT NULL AUTO_INCREMENT,
  `subject_id` int NOT NULL,
  `lecture_date` date NOT NULL,
  `lecture_number` int NOT NULL DEFAULT '1',
  `status` enum('present','absent','cancelled') NOT NULL,
  `remarks` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`attendance_id`),
  UNIQUE KEY `subject_id` (`subject_id`,`lecture_date`,`lecture_number`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`) ON DELETE CASCADE,
  CONSTRAINT `attendance_chk_1` CHECK ((`lecture_number` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,1,'2026-11-02',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(2,1,'2026-11-03',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(3,1,'2026-11-04',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(4,1,'2026-11-05',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(5,1,'2026-11-06',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(6,2,'2026-11-02',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(7,2,'2026-11-03',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(8,2,'2026-11-04',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(9,2,'2026-11-05',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(10,2,'2026-11-06',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(11,7,'2026-11-02',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(12,7,'2026-11-03',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(13,7,'2026-11-04',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(14,7,'2026-11-05',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(15,7,'2026-11-06',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(16,8,'2026-11-02',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(17,8,'2026-11-03',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(18,8,'2026-11-04',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(19,8,'2026-11-05',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(20,8,'2026-11-06',1,'cancelled',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(21,13,'2026-11-02',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(22,13,'2026-11-03',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(23,13,'2026-11-04',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(24,13,'2026-11-05',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(25,13,'2026-11-06',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(26,14,'2026-11-02',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(27,14,'2026-11-03',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(28,14,'2026-11-04',1,'present',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(29,14,'2026-11-05',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12'),(30,14,'2026-11-06',1,'absent',NULL,'2026-12-09 12:19:12','2026-12-09 12:19:12');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `career_goals`
--

DROP TABLE IF EXISTS `career_goals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `career_goals` (
  `career_goal_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `target_role` varchar(150) NOT NULL,
  `target_company` varchar(255) DEFAULT NULL,
  `preferred_location` varchar(255) DEFAULT NULL,
  `employment_type` enum('internship','full_time','part_time','freelance') NOT NULL,
  `expected_annual_salary` decimal(12,2) DEFAULT NULL,
  `expected_monthly_stipend` decimal(12,2) DEFAULT NULL,
  `currency` char(3) NOT NULL DEFAULT 'INR',
  `target_date` date DEFAULT NULL,
  `priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
  `status` enum('pending','in_progress','achieved','cancelled') NOT NULL DEFAULT 'pending',
  `achieved_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`career_goal_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `career_goals_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `career_goals_chk_1` CHECK ((`expected_annual_salary` > 0)),
  CONSTRAINT `career_goals_chk_2` CHECK ((`expected_monthly_stipend` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `career_goals`
--

LOCK TABLES `career_goals` WRITE;
/*!40000 ALTER TABLE `career_goals` DISABLE KEYS */;
INSERT INTO `career_goals` VALUES (1,1,'Secure Software Engineering Job','Prepare for product based companies','Software Engineer','Google','India','full_time',2000000.00,NULL,'INR','2027-06-30','high','in_progress',NULL,'2026-12-09 12:22:24','2026-12-09 12:22:24'),(2,2,'Summer Software Internship','Build backend development skills','Backend Developer Intern','Microsoft','India','internship',NULL,50000.00,'INR','2027-06-01','high','in_progress',NULL,'2026-12-09 12:22:24','2026-12-09 12:22:24'),(3,3,'Machine Learning Internship','Develop strong ML fundamentals','Machine Learning Intern','Amazon','India','internship',NULL,40000.00,'INR','2027-06-01','high','in_progress',NULL,'2026-12-09 12:22:24','2026-12-09 12:22:24');
/*!40000 ALTER TABLE `career_goals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exams`
--

DROP TABLE IF EXISTS `exams`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exams` (
  `exam_id` int NOT NULL AUTO_INCREMENT,
  `subject_id` int NOT NULL,
  `exam_name` varchar(255) NOT NULL,
  `exam_type` enum('quiz','internal','mid_sem','end_sem','practical','other') NOT NULL,
  `exam_date` date NOT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `total_marks` decimal(6,2) NOT NULL,
  `passing_marks` decimal(6,2) DEFAULT NULL,
  `syllabus` text,
  `room_number` varchar(50) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`exam_id`),
  KEY `idx_exams_subject_date` (`subject_id`,`exam_date`),
  CONSTRAINT `exams_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`) ON DELETE CASCADE,
  CONSTRAINT `exams_chk_1` CHECK ((`total_marks` > 0)),
  CONSTRAINT `exams_chk_2` CHECK (((`passing_marks` >= 0) and (`passing_marks` <= `total_marks`))),
  CONSTRAINT `exams_chk_3` CHECK ((`end_time` > `start_time`))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exams`
--

LOCK TABLES `exams` WRITE;
/*!40000 ALTER TABLE `exams` DISABLE KEYS */;
INSERT INTO `exams` VALUES (1,1,'Deep Learning Mid Semester','mid_sem','2026-10-10','09:00:00','11:00:00',50.00,20.00,'ANN, CNN and activation functions','A101','2026-12-09 12:20:29','2026-12-09 12:20:29'),(2,2,'Cloud Computing Mid Semester','mid_sem','2026-10-12','09:00:00','11:00:00',50.00,20.00,'Virtualization and cloud architecture','A102','2026-12-09 12:20:29','2026-12-09 12:20:29'),(3,1,'Deep Learning End Semester','end_sem','2026-12-12','09:00:00','12:00:00',100.00,40.00,'Complete syllabus','A101','2026-12-09 12:20:29','2026-12-09 12:20:29'),(4,4,'EDIPR End Semester','end_sem','2026-12-15','09:00:00','12:00:00',100.00,40.00,'Entrepreneurship and IPR','A102','2026-12-09 12:20:29','2026-12-09 12:20:29'),(5,7,'DBMS Mid Semester','mid_sem','2026-10-10','09:00:00','11:00:00',50.00,20.00,'SQL and normalization','B101','2026-12-09 12:20:29','2026-12-09 12:20:29'),(6,8,'Operating Systems Mid Semester','mid_sem','2026-10-12','09:00:00','11:00:00',50.00,20.00,'Process management and scheduling','B102','2026-12-09 12:20:29','2026-12-09 12:20:29'),(7,9,'Computer Networks End Semester','end_sem','2026-12-14','09:00:00','12:00:00',100.00,40.00,'Complete syllabus','B103','2026-12-09 12:20:29','2026-12-09 12:20:29'),(8,13,'DSA Mid Semester','mid_sem','2026-10-10','09:00:00','11:00:00',50.00,20.00,'Arrays, trees and graphs','C101','2026-12-09 12:20:29','2026-12-09 12:20:29'),(9,14,'OOP Mid Semester','mid_sem','2026-10-12','09:00:00','11:00:00',50.00,20.00,'Inheritance and polymorphism','C102','2026-12-09 12:20:29','2026-12-09 12:20:29'),(10,18,'Python Practical Examination','practical','2026-12-16','10:00:00','12:00:00',50.00,20.00,'Python programming','LAB04','2026-12-09 12:20:29','2026-12-09 12:20:29');
/*!40000 ALTER TABLE `exams` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `goals`
--

DROP TABLE IF EXISTS `goals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `goals` (
  `goal_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `category` enum('academic','career','personal','other') NOT NULL DEFAULT 'personal',
  `goal_type` enum('short_term','long_term') NOT NULL,
  `start_date` date NOT NULL,
  `target_date` date DEFAULT NULL,
  `progress_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
  `status` enum('pending','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
  `completed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`goal_id`),
  KEY `idx_goals_user_status` (`user_id`,`status`),
  CONSTRAINT `goals_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `goals_chk_1` CHECK ((`progress_percentage` between 0 and 100)),
  CONSTRAINT `goals_chk_2` CHECK ((`target_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `goals`
--

LOCK TABLES `goals` WRITE;
/*!40000 ALTER TABLE `goals` DISABLE KEYS */;
INSERT INTO `goals` VALUES (1,1,'Solve 1500 DSA Problems','Improve coding interview preparation','career','long_term','2026-08-01','2027-03-31',80.00,'high','in_progress',NULL,'2026-12-09 12:21:33','2026-12-09 12:21:33'),(2,1,'Achieve 9 SGPA','Improve semester performance','academic','short_term','2026-08-01','2026-12-20',75.00,'high','in_progress',NULL,'2026-12-09 12:21:33','2026-12-09 12:21:33'),(3,2,'Master Backend Development','Learn FastAPI and databases','career','long_term','2026-12-01','2027-04-01',30.00,'high','in_progress',NULL,'2026-12-09 12:21:33','2026-12-09 12:21:33'),(4,3,'Solve 500 DSA Problems','Build problem solving skills','career','long_term','2026-12-01','2027-05-01',20.00,'high','in_progress',NULL,'2026-12-09 12:21:33','2026-12-09 12:21:33'),(5,3,'Develop Daily Reading Habit','Read for 30 minutes every day','personal','short_term','2026-12-01','2026-12-31',25.00,'medium','in_progress',NULL,'2026-12-09 12:21:33','2026-12-09 12:21:33');
/*!40000 ALTER TABLE `goals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `marks`
--

DROP TABLE IF EXISTS `marks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `marks` (
  `mark_id` int NOT NULL AUTO_INCREMENT,
  `exam_id` int NOT NULL,
  `marks_obtained` decimal(6,2) NOT NULL,
  `remarks` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`mark_id`),
  UNIQUE KEY `exam_id` (`exam_id`),
  CONSTRAINT `marks_ibfk_1` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`exam_id`) ON DELETE CASCADE,
  CONSTRAINT `marks_chk_1` CHECK ((`marks_obtained` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `marks`
--

LOCK TABLES `marks` WRITE;
/*!40000 ALTER TABLE `marks` DISABLE KEYS */;
INSERT INTO `marks` VALUES (1,1,42.00,'Excellent performance','2026-12-09 12:20:45','2026-12-09 12:20:45'),(2,2,35.00,'Good performance','2026-12-09 12:20:45','2026-12-09 12:20:45'),(3,5,28.00,'Needs SQL practice','2026-12-09 12:20:45','2026-12-09 12:20:45'),(4,6,38.00,'Good conceptual understanding','2026-12-09 12:20:45','2026-12-09 12:20:45'),(5,8,46.00,'Excellent problem solving','2026-12-09 12:20:45','2026-12-09 12:20:45'),(6,9,18.00,'Needs improvement','2026-12-09 12:20:45','2026-12-09 12:20:45');
/*!40000 ALTER TABLE `marks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `project_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `project_type` enum('personal','academic','hackathon','internship','freelance','open_source') NOT NULL DEFAULT 'personal',
  `technology_stack` json DEFAULT NULL,
  `github_url` varchar(500) DEFAULT NULL,
  `deployment_url` varchar(500) DEFAULT NULL,
  `documentation_url` varchar(500) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `target_date` date DEFAULT NULL,
  `progress_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `status` enum('planned','in_progress','completed','on_hold','cancelled') NOT NULL DEFAULT 'planned',
  `is_portfolio_project` tinyint(1) NOT NULL DEFAULT '0',
  `completed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`project_id`),
  KEY `idx_projects_user_status` (`user_id`,`status`),
  CONSTRAINT `projects_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `projects_chk_1` CHECK ((`progress_percentage` between 0 and 100)),
  CONSTRAINT `projects_chk_2` CHECK ((`target_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES (1,1,'Student AI OS','AI powered student management platform','personal','[\"Python\", \"FastAPI\", \"MySQL\", \"React\", \"Machine Learning\"]',NULL,NULL,NULL,'2026-12-01','2027-02-28',20.00,'in_progress',1,NULL,'2026-12-09 12:23:12','2026-12-09 12:23:12'),(2,1,'DevPilot','Autonomous AI software engineering agent','personal','[\"Python\", \"FastAPI\", \"GitHub API\", \"AI Agents\"]',NULL,NULL,NULL,'2026-12-05','2027-02-15',15.00,'in_progress',1,NULL,'2026-12-09 12:23:12','2026-12-09 12:23:12'),(3,2,'Expense Tracker','Personal finance management application','personal','[\"React\", \"FastAPI\", \"MySQL\"]',NULL,NULL,NULL,'2026-12-01','2027-01-31',30.00,'in_progress',1,NULL,'2026-12-09 12:23:12','2026-12-09 12:23:12'),(4,3,'Movie Recommendation System','Machine learning based recommendation engine','academic','[\"Python\", \"Pandas\", \"Scikit-learn\"]',NULL,NULL,NULL,'2026-12-01','2027-01-15',45.00,'in_progress',1,NULL,'2026-12-09 12:23:12','2026-12-09 12:23:12'),(5,3,'Library Management System','Object oriented programming project','academic','[\"C++\", \"MySQL\"]',NULL,NULL,NULL,'2026-12-01','2026-12-20',0.00,'planned',0,NULL,'2026-12-09 12:23:12','2026-12-09 12:23:12');
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reminders`
--

DROP TABLE IF EXISTS `reminders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reminders` (
  `reminder_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `reminder_type` enum('academic','career','personal','task','other') NOT NULL DEFAULT 'personal',
  `reminder_time` datetime NOT NULL,
  `status` enum('pending','sent','cancelled') NOT NULL DEFAULT 'pending',
  `notification_type` enum('in_app','email','both') NOT NULL DEFAULT 'in_app',
  `sent_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`reminder_id`),
  KEY `idx_reminder_schedule` (`status`,`reminder_time`),
  KEY `idx_reminders_user_time` (`user_id`,`reminder_time`),
  CONSTRAINT `reminders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reminders`
--

LOCK TABLES `reminders` WRITE;
/*!40000 ALTER TABLE `reminders` DISABLE KEYS */;
INSERT INTO `reminders` VALUES (1,1,'Deep Learning Exam','Revise important topics','academic','2026-12-11 18:00:00','pending','both',NULL,'2026-12-09 12:21:41','2026-12-09 12:21:41'),(2,1,'Apply for Software Jobs','Check career portals','career','2026-12-10 09:00:00','pending','in_app',NULL,'2026-12-09 12:21:41','2026-12-09 12:21:41'),(3,2,'DBMS Assignment Deadline','Submit assignment before deadline','academic','2026-12-12 18:00:00','pending','both',NULL,'2026-12-09 12:21:41','2026-12-09 12:21:41'),(4,3,'Daily DSA Practice','Solve three coding problems','task','2026-12-10 19:00:00','pending','in_app',NULL,'2026-12-09 12:21:41','2026-12-09 12:21:41'),(5,3,'Exercise Reminder','Complete evening workout','personal','2026-12-10 17:00:00','pending','in_app',NULL,'2026-12-09 12:21:41','2026-12-09 12:21:41');
/*!40000 ALTER TABLE `reminders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `resources`
--

DROP TABLE IF EXISTS `resources`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resources` (
  `resource_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `skill_id` int DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `resource_type` enum('course','video','article','book','documentation','coding_sheet','practice_platform','other') NOT NULL,
  `resource_url` text NOT NULL,
  `difficulty_level` enum('beginner','intermediate','advanced','all_levels') NOT NULL DEFAULT 'all_levels',
  `estimated_hours` decimal(8,2) DEFAULT NULL,
  `is_free` tinyint(1) NOT NULL DEFAULT '1',
  `is_bookmarked` tinyint(1) NOT NULL DEFAULT '0',
  `progress_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `status` enum('not_started','in_progress','completed') NOT NULL DEFAULT 'not_started',
  `completed_at` datetime DEFAULT NULL,
  `notes` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`resource_id`),
  KEY `user_id` (`user_id`),
  KEY `skill_id` (`skill_id`),
  CONSTRAINT `resources_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `resources_ibfk_2` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`skill_id`) ON DELETE SET NULL,
  CONSTRAINT `resources_chk_1` CHECK ((`estimated_hours` > 0)),
  CONSTRAINT `resources_chk_2` CHECK ((`progress_percentage` between 0 and 100))
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `resources`
--

LOCK TABLES `resources` WRITE;
/*!40000 ALTER TABLE `resources` DISABLE KEYS */;
INSERT INTO `resources` VALUES (8,1,5,'LeetCode','Coding interview practice','practice_platform','https://leetcode.com/','all_levels',200.00,1,1,75.00,'in_progress',NULL,NULL,'2026-12-09 12:26:20','2026-12-09 12:26:20'),(9,1,10,'FastAPI Documentation','Official FastAPI tutorial','documentation','https://fastapi.tiangolo.com/','intermediate',30.00,1,1,25.00,'in_progress',NULL,NULL,'2026-12-09 12:26:20','2026-12-09 12:26:20'),(10,1,24,'System Design Primer','System design interview preparation','documentation','https://github.com/donnemartin/system-design-primer','advanced',80.00,1,1,0.00,'not_started',NULL,NULL,'2026-12-09 12:26:20','2026-12-09 12:26:20'),(11,2,2,'Python Tutorial','Official Python documentation','documentation','https://docs.python.org/3/tutorial/','beginner',20.00,1,1,80.00,'in_progress',NULL,NULL,'2026-12-09 12:26:20','2026-12-09 12:26:20'),(12,2,12,'MySQL Documentation','Database reference material','documentation','https://dev.mysql.com/doc/','all_levels',40.00,1,0,30.00,'in_progress',NULL,NULL,'2026-12-09 12:26:20','2026-12-09 12:26:20'),(13,3,14,'Google ML Crash Course','Machine learning fundamentals','course','https://developers.google.com/machine-learning/crash-course','beginner',20.00,1,1,15.00,'in_progress',NULL,NULL,'2026-12-09 12:26:20','2026-12-09 12:26:20'),(14,3,1,'Learn C++','C++ programming tutorials','article','https://www.learncpp.com/','all_levels',60.00,1,1,40.00,'in_progress',NULL,NULL,'2026-12-09 12:26:20','2026-12-09 12:26:20');
/*!40000 ALTER TABLE `resources` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roadmap_steps`
--

DROP TABLE IF EXISTS `roadmap_steps`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roadmap_steps` (
  `step_id` int NOT NULL AUTO_INCREMENT,
  `roadmap_id` int NOT NULL,
  `skill_id` int DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `step_number` int NOT NULL,
  `estimated_hours` decimal(8,2) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `target_date` date DEFAULT NULL,
  `priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
  `status` enum('pending','in_progress','completed','skipped') NOT NULL DEFAULT 'pending',
  `completed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`step_id`),
  UNIQUE KEY `roadmap_id` (`roadmap_id`,`step_number`),
  KEY `skill_id` (`skill_id`),
  CONSTRAINT `roadmap_steps_ibfk_1` FOREIGN KEY (`roadmap_id`) REFERENCES `roadmaps` (`roadmap_id`) ON DELETE CASCADE,
  CONSTRAINT `roadmap_steps_ibfk_2` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`skill_id`) ON DELETE SET NULL,
  CONSTRAINT `roadmap_steps_chk_1` CHECK ((`step_number` > 0)),
  CONSTRAINT `roadmap_steps_chk_2` CHECK ((`estimated_hours` > 0)),
  CONSTRAINT `roadmap_steps_chk_3` CHECK ((`target_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roadmap_steps`
--

LOCK TABLES `roadmap_steps` WRITE;
/*!40000 ALTER TABLE `roadmap_steps` DISABLE KEYS */;
INSERT INTO `roadmap_steps` VALUES (1,1,5,'Advanced DSA','Practice advanced algorithms',1,100.00,'2026-12-01','2027-01-15','high','in_progress',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04'),(2,1,10,'Backend Development','Build production ready REST APIs',2,80.00,'2027-01-16','2027-02-28','high','pending',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04'),(3,1,24,'System Design','Learn distributed system architecture',3,100.00,'2027-03-01','2027-05-31','high','pending',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04'),(4,2,2,'Python Fundamentals','Learn Python programming',1,40.00,'2026-12-01','2026-12-07','high','completed','2026-12-07 18:00:00','2026-12-09 12:23:04','2026-12-09 12:23:04'),(5,2,10,'FastAPI Development','Build REST APIs and authentication',2,60.00,'2026-12-08','2027-01-31','high','in_progress',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04'),(6,2,12,'Database Development','Learn SQL and database optimization',3,50.00,'2027-02-01','2027-04-30','medium','pending',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04'),(7,3,2,'Python for Data Science','Learn NumPy and Pandas',1,40.00,'2026-12-01','2026-12-31','high','in_progress',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04'),(8,3,14,'Classical Machine Learning','Learn regression and classification',2,100.00,'2027-01-01','2027-03-31','high','pending',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04'),(9,3,15,'Deep Learning Fundamentals','Learn artificial neural networks',3,80.00,'2027-04-01','2027-05-31','medium','pending',NULL,'2026-12-09 12:23:04','2026-12-09 12:23:04');
/*!40000 ALTER TABLE `roadmap_steps` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roadmaps`
--

DROP TABLE IF EXISTS `roadmaps`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roadmaps` (
  `roadmap_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `career_goal_id` int DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `difficulty_level` enum('beginner','intermediate','advanced') NOT NULL DEFAULT 'beginner',
  `start_date` date NOT NULL,
  `target_date` date DEFAULT NULL,
  `generated_by` enum('manual','ai') NOT NULL DEFAULT 'manual',
  `status` enum('pending','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
  `completed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`roadmap_id`),
  KEY `career_goal_id` (`career_goal_id`),
  KEY `idx_roadmaps_user_status` (`user_id`,`status`),
  CONSTRAINT `roadmaps_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `roadmaps_ibfk_2` FOREIGN KEY (`career_goal_id`) REFERENCES `career_goals` (`career_goal_id`) ON DELETE SET NULL,
  CONSTRAINT `roadmaps_chk_1` CHECK ((`target_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roadmaps`
--

LOCK TABLES `roadmaps` WRITE;
/*!40000 ALTER TABLE `roadmaps` DISABLE KEYS */;
INSERT INTO `roadmaps` VALUES (1,1,1,'Software Engineering Roadmap','Complete software engineering preparation','advanced','2026-12-01','2027-05-31','ai','in_progress',NULL,'2026-12-09 12:22:52','2026-12-09 12:22:52'),(2,2,2,'Backend Developer Roadmap','Python, FastAPI, databases and deployment','intermediate','2026-12-01','2027-04-30','ai','in_progress',NULL,'2026-12-09 12:22:52','2026-12-09 12:22:52'),(3,3,3,'Machine Learning Roadmap','Python, statistics and machine learning','beginner','2026-12-01','2027-05-31','manual','in_progress',NULL,'2026-12-09 12:22:52','2026-12-09 12:22:52');
/*!40000 ALTER TABLE `roadmaps` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `semesters`
--

DROP TABLE IF EXISTS `semesters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `semesters` (
  `semester_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `semester_number` int NOT NULL,
  `academic_year` varchar(20) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `status` enum('upcoming','ongoing','completed') NOT NULL DEFAULT 'upcoming',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`semester_id`),
  UNIQUE KEY `user_id` (`user_id`,`semester_number`),
  KEY `idx_semesters_user_status` (`user_id`,`status`),
  CONSTRAINT `semesters_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `semesters_chk_1` CHECK ((`semester_number` > 0)),
  CONSTRAINT `semesters_chk_2` CHECK ((`end_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `semesters`
--

LOCK TABLES `semesters` WRITE;
/*!40000 ALTER TABLE `semesters` DISABLE KEYS */;
INSERT INTO `semesters` VALUES (1,1,6,'2025-2026','2026-01-05','2026-06-05','completed','2026-12-09 12:15:44','2026-12-09 12:15:44'),(2,1,7,'2026-2027','2026-08-01','2026-12-20','ongoing','2026-12-09 12:15:44','2026-12-09 12:15:44'),(3,1,8,'2026-2027','2027-01-05','2027-06-05','upcoming','2026-12-09 12:15:44','2026-12-09 12:15:44'),(4,2,4,'2025-2026','2026-01-05','2026-06-05','completed','2026-12-09 12:15:44','2026-12-09 12:15:44'),(5,2,5,'2026-2027','2026-08-01','2026-12-20','ongoing','2026-12-09 12:15:44','2026-12-09 12:15:44'),(6,2,6,'2026-2027','2027-01-05','2027-06-05','upcoming','2026-12-09 12:15:44','2026-12-09 12:15:44'),(7,3,2,'2025-2026','2026-01-05','2026-06-05','completed','2026-12-09 12:15:44','2026-12-09 12:15:44'),(8,3,3,'2026-2027','2026-08-01','2026-12-20','ongoing','2026-12-09 12:15:44','2026-12-09 12:15:44'),(9,3,4,'2026-2027','2027-01-05','2027-06-05','upcoming','2026-12-09 12:15:44','2026-12-09 12:15:44'),(10,6,1,'2026-2027','2026-12-01','2027-04-30','ongoing','2026-12-12 22:58:12','2026-12-12 22:59:29');
/*!40000 ALTER TABLE `semesters` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `skills`
--

DROP TABLE IF EXISTS `skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `skills` (
  `skill_id` int NOT NULL AUTO_INCREMENT,
  `skill_name` varchar(150) NOT NULL,
  `category` enum('programming','dsa','frontend','backend','database','ai_ml','cloud','devops','system_design','core_cs','soft_skills','other') NOT NULL,
  `description` text,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`skill_id`),
  UNIQUE KEY `skill_name` (`skill_name`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `skills`
--

LOCK TABLES `skills` WRITE;
/*!40000 ALTER TABLE `skills` DISABLE KEYS */;
INSERT INTO `skills` VALUES (1,'C++','programming',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(2,'Python','programming',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(3,'Java','programming',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(4,'JavaScript','programming',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(5,'Data Structures and Algorithms','dsa',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(6,'HTML','frontend',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(7,'CSS','frontend',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(8,'React','frontend',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(9,'Flutter','frontend',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(10,'FastAPI','backend',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(11,'Node.js','backend',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(12,'MySQL','database',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(13,'MongoDB','database',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(14,'Machine Learning','ai_ml',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(15,'Deep Learning','ai_ml',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(16,'Generative AI','ai_ml',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(17,'Operating Systems','core_cs',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(18,'Computer Networks','core_cs',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(19,'DBMS','core_cs',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(20,'Docker','devops',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(21,'Git','devops',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(22,'AWS','cloud',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(23,'Low Level Design','system_design',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(24,'High Level Design','system_design',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47'),(25,'Communication','soft_skills',NULL,1,'2026-12-09 11:40:47','2026-12-09 11:40:47');
/*!40000 ALTER TABLE `skills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_profiles`
--

DROP TABLE IF EXISTS `student_profiles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_profiles` (
  `profile_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `full_name` varchar(255) NOT NULL,
  `college_name` varchar(255) NOT NULL,
  `degree` varchar(100) NOT NULL,
  `branch` varchar(100) NOT NULL,
  `current_semester` int NOT NULL,
  `graduation_year` int NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`profile_id`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `student_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `student_profiles_chk_1` CHECK ((`current_semester` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_profiles`
--

LOCK TABLES `student_profiles` WRITE;
/*!40000 ALTER TABLE `student_profiles` DISABLE KEYS */;
INSERT INTO `student_profiles` VALUES (1,1,'Aarav Sharma','NIET Greater Noida','B.Tech','Computer Science',7,2027,'2026-12-09 12:13:36','2026-12-09 12:13:36'),(2,2,'Riya Singh','Delhi Technological University','B.Tech','Information Technology',5,2028,'2026-12-09 12:13:36','2026-12-09 12:13:36'),(3,3,'Rahul Verma','Amity University','B.Tech','Data Science',3,2029,'2026-12-09 12:13:36','2026-12-09 12:13:36'),(4,4,'Test Student','Test University','B.Tech','Computer Science',4,2029,'2026-12-12 19:54:06','2026-12-12 19:54:06'),(5,5,'student','abc','B.tech','Computer science',1,2029,'2026-12-12 21:21:03','2026-12-12 21:21:03'),(6,6,'Test Student','NIET','B.Tech','Computer Science',4,2029,'2026-12-12 21:57:31','2026-12-12 21:57:31');
/*!40000 ALTER TABLE `student_profiles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `student_skills`
--

DROP TABLE IF EXISTS `student_skills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `student_skills` (
  `student_skill_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `skill_id` int NOT NULL,
  `proficiency_level` enum('beginner','intermediate','advanced','expert') NOT NULL DEFAULT 'beginner',
  `progress_percentage` decimal(5,2) NOT NULL DEFAULT '0.00',
  `experience_months` int NOT NULL DEFAULT '0',
  `confidence_rating` int DEFAULT NULL,
  `status` enum('not_started','learning','completed','needs_revision') NOT NULL DEFAULT 'not_started',
  `is_target_skill` tinyint(1) NOT NULL DEFAULT '0',
  `last_practiced_at` datetime DEFAULT NULL,
  `notes` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`student_skill_id`),
  UNIQUE KEY `user_id` (`user_id`,`skill_id`),
  KEY `skill_id` (`skill_id`),
  KEY `idx_student_skills_user_status` (`user_id`,`status`),
  CONSTRAINT `student_skills_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `student_skills_ibfk_2` FOREIGN KEY (`skill_id`) REFERENCES `skills` (`skill_id`) ON DELETE RESTRICT,
  CONSTRAINT `student_skills_chk_1` CHECK ((`progress_percentage` between 0 and 100)),
  CONSTRAINT `student_skills_chk_2` CHECK ((`experience_months` >= 0)),
  CONSTRAINT `student_skills_chk_3` CHECK ((`confidence_rating` between 1 and 5))
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `student_skills`
--

LOCK TABLES `student_skills` WRITE;
/*!40000 ALTER TABLE `student_skills` DISABLE KEYS */;
INSERT INTO `student_skills` VALUES (1,1,1,'advanced',90.00,24,5,'completed',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(2,1,5,'advanced',85.00,24,4,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(3,1,2,'intermediate',65.00,12,4,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(4,1,10,'beginner',30.00,2,2,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(5,1,12,'intermediate',70.00,12,4,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(6,1,24,'beginner',0.00,0,1,'not_started',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(7,1,21,'intermediate',75.00,12,4,'learning',0,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(8,2,2,'intermediate',65.00,12,3,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(9,2,10,'beginner',20.00,1,2,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(10,2,12,'intermediate',60.00,8,3,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(11,2,8,'beginner',15.00,1,2,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(12,2,20,'beginner',0.00,0,1,'not_started',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(13,3,1,'intermediate',55.00,8,3,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(14,3,5,'beginner',35.00,6,3,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(15,3,2,'intermediate',60.00,8,3,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(16,3,14,'beginner',25.00,2,2,'learning',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43'),(17,3,15,'beginner',0.00,0,1,'not_started',1,NULL,NULL,'2026-12-09 12:22:43','2026-12-09 12:22:43');
/*!40000 ALTER TABLE `student_skills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `study_materials`
--

DROP TABLE IF EXISTS `study_materials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `study_materials` (
  `material_id` int NOT NULL AUTO_INCREMENT,
  `subject_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `material_type` enum('notes','pdf','video','book','website','presentation','other') NOT NULL,
  `resource_url` text,
  `file_path` varchar(500) DEFAULT NULL,
  `is_bookmarked` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`material_id`),
  KEY `subject_id` (`subject_id`),
  CONSTRAINT `study_materials_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`) ON DELETE CASCADE,
  CONSTRAINT `study_materials_chk_1` CHECK (((`resource_url` is not null) or (`file_path` is not null)))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `study_materials`
--

LOCK TABLES `study_materials` WRITE;
/*!40000 ALTER TABLE `study_materials` DISABLE KEYS */;
INSERT INTO `study_materials` VALUES (1,1,'TensorFlow Documentation','Deep learning reference material','website','https://www.tensorflow.org/learn',NULL,1,'2026-12-09 12:21:12','2026-12-09 12:21:12'),(2,2,'AWS Documentation','Cloud computing fundamentals','website','https://docs.aws.amazon.com/',NULL,1,'2026-12-09 12:21:12','2026-12-09 12:21:12'),(3,3,'Arduino Documentation','IoT development resources','website','https://docs.arduino.cc/',NULL,0,'2026-12-09 12:21:12','2026-12-09 12:21:12'),(4,7,'MySQL Reference Manual','SQL and database concepts','website','https://dev.mysql.com/doc/',NULL,1,'2026-12-09 12:21:12','2026-12-09 12:21:12'),(5,8,'Operating Systems Three Easy Pieces','Operating system concepts','book','https://pages.cs.wisc.edu/~remzi/OSTEP/',NULL,1,'2026-12-09 12:21:12','2026-12-09 12:21:12'),(6,13,'CP Algorithms','Data structures and algorithms','website','https://cp-algorithms.com/',NULL,1,'2026-12-09 12:21:12','2026-12-09 12:21:12'),(7,18,'Python Official Tutorial','Python programming fundamentals','website','https://docs.python.org/3/tutorial/',NULL,0,'2026-12-09 12:21:12','2026-12-09 12:21:12');
/*!40000 ALTER TABLE `study_materials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `study_plan_items`
--

DROP TABLE IF EXISTS `study_plan_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `study_plan_items` (
  `item_id` int NOT NULL AUTO_INCREMENT,
  `plan_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `scheduled_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
  `status` enum('pending','in_progress','completed','skipped','cancelled') NOT NULL DEFAULT 'pending',
  `completed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`item_id`),
  KEY `idx_plan_schedule` (`plan_id`,`scheduled_date`,`start_time`),
  CONSTRAINT `study_plan_items_ibfk_1` FOREIGN KEY (`plan_id`) REFERENCES `study_plans` (`plan_id`) ON DELETE CASCADE,
  CONSTRAINT `study_plan_items_chk_1` CHECK ((`end_time` > `start_time`))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `study_plan_items`
--

LOCK TABLES `study_plan_items` WRITE;
/*!40000 ALTER TABLE `study_plan_items` DISABLE KEYS */;
INSERT INTO `study_plan_items` VALUES (1,1,'Graph Algorithms','Practice graph problems','2026-12-10','09:00:00','11:00:00','high','pending',NULL,'2026-12-09 12:22:11','2026-12-09 12:22:11'),(2,1,'FastAPI Authentication','Learn JWT authentication','2026-12-10','12:00:00','14:00:00','high','pending',NULL,'2026-12-09 12:22:11','2026-12-09 12:22:11'),(3,1,'System Design','Learn scalability basics','2026-12-11','09:00:00','11:00:00','medium','pending',NULL,'2026-12-09 12:22:11','2026-12-09 12:22:11'),(4,2,'DBMS Revision','Revise normalization and SQL','2026-12-10','09:00:00','11:00:00','high','pending',NULL,'2026-12-09 12:22:11','2026-12-09 12:22:11'),(5,2,'OS Revision','Revise process scheduling','2026-12-11','09:00:00','11:00:00','high','pending',NULL,'2026-12-09 12:22:11','2026-12-09 12:22:11'),(6,3,'Arrays and Strings','Solve practice problems','2026-12-10','10:00:00','12:00:00','high','pending',NULL,'2026-12-09 12:22:11','2026-12-09 12:22:11'),(7,3,'Linked Lists','Implement linked list operations','2026-12-11','10:00:00','12:00:00','medium','pending',NULL,'2026-12-09 12:22:11','2026-12-09 12:22:11');
/*!40000 ALTER TABLE `study_plan_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `study_plans`
--

DROP TABLE IF EXISTS `study_plans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `study_plans` (
  `plan_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `category` enum('academic','career','mixed') NOT NULL DEFAULT 'academic',
  `plan_type` enum('daily','weekly','monthly','custom') NOT NULL DEFAULT 'daily',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `target_study_minutes` int NOT NULL,
  `generated_by` enum('manual','ai') NOT NULL DEFAULT 'manual',
  `status` enum('upcoming','active','completed','cancelled') NOT NULL DEFAULT 'upcoming',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`plan_id`),
  KEY `idx_study_plans_user_status` (`user_id`,`status`),
  CONSTRAINT `study_plans_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `study_plans_chk_1` CHECK ((`target_study_minutes` > 0)),
  CONSTRAINT `study_plans_chk_2` CHECK ((`end_date` >= `start_date`))
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `study_plans`
--

LOCK TABLES `study_plans` WRITE;
/*!40000 ALTER TABLE `study_plans` DISABLE KEYS */;
INSERT INTO `study_plans` VALUES (1,1,'Weekly Placement Preparation','DSA, backend and interview preparation','career','weekly','2026-12-07','2026-12-13',1800,'ai','active','2026-12-09 12:22:01','2026-12-09 12:22:01'),(2,2,'Semester Examination Preparation','Prepare all academic subjects','academic','weekly','2026-12-07','2026-12-13',1500,'manual','active','2026-12-09 12:22:01','2026-12-09 12:22:01'),(3,3,'DSA Learning Plan','Build strong programming fundamentals','career','weekly','2026-12-07','2026-12-13',1200,'ai','active','2026-12-09 12:22:01','2026-12-09 12:22:01');
/*!40000 ALTER TABLE `study_plans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `study_sessions`
--

DROP TABLE IF EXISTS `study_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `study_sessions` (
  `session_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` enum('academic','career','personal','other') NOT NULL DEFAULT 'academic',
  `session_type` enum('normal','pomodoro','deep_work') NOT NULL DEFAULT 'normal',
  `start_time` datetime NOT NULL,
  `end_time` datetime DEFAULT NULL,
  `break_minutes` int NOT NULL DEFAULT '0',
  `focus_rating` int DEFAULT NULL,
  `status` enum('ongoing','completed','cancelled') NOT NULL DEFAULT 'ongoing',
  `notes` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`session_id`),
  KEY `idx_study_sessions` (`user_id`,`start_time`),
  CONSTRAINT `study_sessions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `study_sessions_chk_1` CHECK ((`break_minutes` >= 0)),
  CONSTRAINT `study_sessions_chk_2` CHECK ((`focus_rating` between 1 and 5)),
  CONSTRAINT `study_sessions_chk_3` CHECK ((`end_time` > `start_time`))
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `study_sessions`
--

LOCK TABLES `study_sessions` WRITE;
/*!40000 ALTER TABLE `study_sessions` DISABLE KEYS */;
INSERT INTO `study_sessions` VALUES (1,1,'Graph Algorithms','career','deep_work','2026-12-07 09:00:00','2026-12-07 11:00:00',10,5,'completed','Practiced BFS and DFS','2026-12-09 12:21:53','2026-12-09 12:21:53'),(2,1,'Deep Learning Revision','academic','pomodoro','2026-12-08 10:00:00','2026-12-08 12:00:00',15,4,'completed','Revised CNN architecture','2026-12-09 12:21:53','2026-12-09 12:21:53'),(3,1,'FastAPI Learning','career','normal','2026-12-08 15:00:00','2026-12-08 17:00:00',10,4,'completed','Learned API routing','2026-12-09 12:21:53','2026-12-09 12:21:53'),(4,2,'SQL Practice','academic','deep_work','2026-12-07 09:00:00','2026-12-07 11:00:00',10,4,'completed','Practiced joins','2026-12-09 12:21:53','2026-12-09 12:21:53'),(5,2,'Operating Systems','academic','pomodoro','2026-12-08 14:00:00','2026-12-08 15:30:00',10,3,'completed','Revised deadlocks','2026-12-09 12:21:53','2026-12-09 12:21:53'),(6,3,'C++ Practice','career','normal','2026-12-08 18:00:00','2026-12-08 20:00:00',15,4,'completed','Practiced STL','2026-12-09 12:21:53','2026-12-09 12:21:53');
/*!40000 ALTER TABLE `study_sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `subjects`
--

DROP TABLE IF EXISTS `subjects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `subjects` (
  `subject_id` int NOT NULL AUTO_INCREMENT,
  `semester_id` int NOT NULL,
  `subject_name` varchar(255) NOT NULL,
  `subject_code` varchar(50) NOT NULL,
  `credits` int NOT NULL,
  `subject_type` enum('theory','practical','both') NOT NULL DEFAULT 'theory',
  `teacher_name` varchar(255) DEFAULT NULL,
  `description` text,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`subject_id`),
  UNIQUE KEY `semester_id` (`semester_id`,`subject_code`),
  CONSTRAINT `subjects_ibfk_1` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`semester_id`) ON DELETE CASCADE,
  CONSTRAINT `subjects_chk_1` CHECK ((`credits` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `subjects`
--

LOCK TABLES `subjects` WRITE;
/*!40000 ALTER TABLE `subjects` DISABLE KEYS */;
INSERT INTO `subjects` VALUES (1,2,'Deep Learning','CS701',4,'both','Dr. Sharma',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(2,2,'Cloud Computing','CS702',3,'theory','Dr. Verma',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(3,2,'Internet of Things','CS703',4,'both','Dr. Gupta',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(4,2,'Entrepreneurship Development and IPR','CS704',3,'theory','Dr. Singh',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(5,2,'Human Psychology and OB','CS705',3,'theory','Dr. Mehta',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(6,2,'Major Project','CS706',6,'practical','Dr. Kumar',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(7,5,'Database Management Systems','IT501',4,'both','Dr. Sharma',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(8,5,'Operating Systems','IT502',4,'both','Dr. Verma',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(9,5,'Computer Networks','IT503',4,'both','Dr. Gupta',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(10,5,'Machine Learning','IT504',4,'both','Dr. Singh',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(11,5,'Software Engineering','IT505',3,'theory','Dr. Mehta',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(12,5,'Web Development','IT506',3,'practical','Dr. Kumar',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(13,8,'Data Structures and Algorithms','DS301',4,'both','Dr. Sharma',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(14,8,'Object Oriented Programming','DS302',4,'both','Dr. Verma',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(15,8,'Discrete Mathematics','DS303',3,'theory','Dr. Gupta',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(16,8,'Digital Electronics','DS304',3,'both','Dr. Singh',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(17,8,'Probability and Statistics','DS305',4,'theory','Dr. Mehta',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(18,8,'Python Programming','DS306',3,'both','Dr. Kumar',NULL,'2026-12-09 12:17:18','2026-12-09 12:17:18'),(19,10,'dbms','CS401',3,'theory','rajsharma',NULL,'2026-12-12 23:03:10','2026-12-12 23:03:10');
/*!40000 ALTER TABLE `subjects` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tasks`
--

DROP TABLE IF EXISTS `tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tasks` (
  `task_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text,
  `category` enum('academic','career','personal','other') NOT NULL DEFAULT 'personal',
  `priority` enum('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
  `status` enum('pending','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
  `deadline` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `estimated_minutes` int DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`task_id`),
  KEY `idx_tasks_user_status_deadline` (`user_id`,`status`,`deadline`),
  CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `tasks_chk_1` CHECK ((`estimated_minutes` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tasks`
--

LOCK TABLES `tasks` WRITE;
/*!40000 ALTER TABLE `tasks` DISABLE KEYS */;
INSERT INTO `tasks` VALUES (1,1,'Solve 5 DSA problems','Practice graph algorithms','career','high','pending','2026-12-10 22:00:00',NULL,120,'2026-12-09 12:21:26','2026-12-09 12:21:26'),(2,1,'Revise Deep Learning','Prepare CNN and ANN','academic','urgent','in_progress','2026-12-11 20:00:00',NULL,180,'2026-12-09 12:21:26','2026-12-09 12:21:26'),(3,1,'Update Resume','Add latest projects','career','medium','completed','2026-12-08 20:00:00','2026-12-08 18:00:00',60,'2026-12-09 12:21:26','2026-12-09 12:21:26'),(4,2,'Practice SQL','Solve SQL interview questions','career','high','pending','2026-12-11 20:00:00',NULL,90,'2026-12-09 12:21:26','2026-12-09 12:21:26'),(5,2,'Complete DBMS Assignment','Finish remaining queries','academic','high','in_progress','2026-12-12 20:00:00',NULL,120,'2026-12-09 12:21:26','2026-12-09 12:21:26'),(6,3,'Learn C++ STL','Practice vectors and maps','career','medium','pending','2026-12-13 20:00:00',NULL,90,'2026-12-09 12:21:26','2026-12-09 12:21:26'),(7,3,'Morning Exercise','Daily fitness routine','personal','low','completed','2026-12-09 08:00:00','2026-12-09 07:30:00',30,'2026-12-09 12:21:26','2026-12-09 12:21:26');
/*!40000 ALTER TABLE `tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `timetable`
--

DROP TABLE IF EXISTS `timetable`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `timetable` (
  `timetable_id` int NOT NULL AUTO_INCREMENT,
  `subject_id` int NOT NULL,
  `day_of_week` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday') NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `room_number` varchar(50) DEFAULT NULL,
  `lecture_type` enum('theory','practical','tutorial') NOT NULL DEFAULT 'theory',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`timetable_id`),
  UNIQUE KEY `subject_id` (`subject_id`,`day_of_week`,`start_time`),
  CONSTRAINT `timetable_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`subject_id`) ON DELETE CASCADE,
  CONSTRAINT `timetable_chk_1` CHECK ((`end_time` > `start_time`))
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `timetable`
--

LOCK TABLES `timetable` WRITE;
/*!40000 ALTER TABLE `timetable` DISABLE KEYS */;
INSERT INTO `timetable` VALUES (1,1,'monday','09:00:00','10:00:00','A101','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(2,2,'monday','10:00:00','11:00:00','A102','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(3,1,'tuesday','11:00:00','13:00:00','LAB01','practical','2026-12-09 12:26:10','2026-12-09 12:26:10'),(4,2,'wednesday','09:00:00','10:00:00','A102','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(5,1,'thursday','10:00:00','11:00:00','A101','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(6,2,'friday','11:00:00','12:00:00','A102','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(7,7,'monday','09:00:00','10:00:00','B101','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(8,8,'monday','10:00:00','11:00:00','B102','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(9,7,'tuesday','11:00:00','13:00:00','LAB02','practical','2026-12-09 12:26:10','2026-12-09 12:26:10'),(10,8,'wednesday','09:00:00','10:00:00','B102','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(11,7,'thursday','10:00:00','11:00:00','B101','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(12,8,'friday','11:00:00','13:00:00','LAB03','practical','2026-12-09 12:26:10','2026-12-09 12:26:10'),(13,13,'monday','09:00:00','10:00:00','C101','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(14,14,'monday','10:00:00','11:00:00','C102','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(15,13,'tuesday','11:00:00','13:00:00','LAB04','practical','2026-12-09 12:26:10','2026-12-09 12:26:10'),(16,14,'wednesday','09:00:00','10:00:00','C102','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(17,13,'thursday','10:00:00','11:00:00','C101','theory','2026-12-09 12:26:10','2026-12-09 12:26:10'),(18,14,'friday','11:00:00','13:00:00','LAB05','practical','2026-12-09 12:26:10','2026-12-09 12:26:10');
/*!40000 ALTER TABLE `timetable` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'student1@example.com','test_hash_1',1,'2026-12-09 12:12:47','2026-12-09 12:12:47'),(2,'student2@example.com','test_hash_2',1,'2026-12-09 12:12:47','2026-12-09 12:12:47'),(3,'student3@example.com','test_hash_3',1,'2026-12-09 12:12:47','2026-12-09 12:12:47'),(4,'student01@example.com','$argon2id$v=19$m=65536,t=3,p=4$4hEWoBo6vtl6Q9D3TfIfUg$kFdtpkOnSPgYEipBrlEJP9xYxhnEz+wtsoi5o52h6zs',1,'2026-12-12 19:54:06','2026-12-12 19:54:06'),(5,'student@example.com','$argon2id$v=19$m=65536,t=3,p=4$peesA9zcJaIYEfR2BB66UA$0k5ByhGGpH4iB+p8IeXKnC7Cs4fCkZY8wLwIQNXKqiI',1,'2026-12-12 21:21:03','2026-12-12 21:21:03'),(6,'student@test.com','$argon2id$v=19$m=65536,t=3,p=4$B8yqLzJN4pVchrTrtqDCKQ$2HIZiCf39/wX9lR5w5Sxw/7WlwEFqCnd/6lRopN1fpw',1,'2026-12-12 21:57:31','2026-12-12 21:57:31');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'student_ai_os_v2'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-13 11:42:09
