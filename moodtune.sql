-- MySQL dump 10.13  Distrib 8.0.32, for Linux (x86_64)
--
-- Host: localhost    Database: moodtune
-- ------------------------------------------------------
-- Server version	8.0.32-0ubuntu0.22.04.2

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
-- Table structure for table `Admin`
--

DROP TABLE IF EXISTS `Admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Admin` (
  `setting_id` char(36) NOT NULL,
  `key` varchar(100) NOT NULL,
  `value` text,
  `description` text,
  PRIMARY KEY (`setting_id`),
  UNIQUE KEY `key` (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Admin`
--

LOCK TABLES `Admin` WRITE;
/*!40000 ALTER TABLE `Admin` DISABLE KEYS */;
INSERT INTO `Admin` VALUES ('a908c5a1-2b98-11f0-8cfb-96c033798aa1','filter_explicit_content','true','Hide songs marked as explicit');
/*!40000 ALTER TABLE `Admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Feedbacks`
--

DROP TABLE IF EXISTS `Feedbacks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Feedbacks` (
  `feedback_id` int NOT NULL AUTO_INCREMENT,
  `user_id` char(36) DEFAULT NULL,
  `spotify_track_id` varchar(50) DEFAULT NULL,
  `thumbs_up` tinyint(1) DEFAULT NULL,
  `custom_tags` json DEFAULT NULL,
  `notes` text,
  `timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`feedback_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `Feedbacks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Feedbacks`
--

LOCK TABLES `Feedbacks` WRITE;
/*!40000 ALTER TABLE `Feedbacks` DISABLE KEYS */;
INSERT INTO `Feedbacks` VALUES (1,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:05:28'),(2,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:05:53'),(3,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:05:53'),(4,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:05:56'),(5,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:09:04'),(6,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:09:21'),(7,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:09:21'),(8,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:09:23'),(9,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:09:24'),(10,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:09:24'),(11,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:09:25'),(12,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:11:01'),(13,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:11:01'),(14,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:11:01'),(15,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',1,NULL,NULL,'2025-06-10 07:11:02'),(16,'e24fe9b6-e959-41cf-823d-0c3f902ddbd4','undefined',0,NULL,NULL,'2025-06-10 07:12:03');
/*!40000 ALTER TABLE `Feedbacks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Mood_history`
--

DROP TABLE IF EXISTS `Mood_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Mood_history` (
  `entry_id` int NOT NULL AUTO_INCREMENT,
  `user_id` char(36) DEFAULT NULL,
  `mood` varchar(30) DEFAULT NULL,
  `timestamp` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`entry_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `Mood_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Mood_history`
--

LOCK TABLES `Mood_history` WRITE;
/*!40000 ALTER TABLE `Mood_history` DISABLE KEYS */;
/*!40000 ALTER TABLE `Mood_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Playlists`
--

DROP TABLE IF EXISTS `Playlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Playlists` (
  `playlist_id` char(36) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `mood` varchar(30) DEFAULT NULL,
  `name` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`playlist_id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `Playlists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `Users` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Playlists`
--

LOCK TABLES `Playlists` WRITE;
/*!40000 ALTER TABLE `Playlists` DISABLE KEYS */;
/*!40000 ALTER TABLE `Playlists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `SpotifyTracks`
--

DROP TABLE IF EXISTS `SpotifyTracks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `SpotifyTracks` (
  `spotify_track_id` varchar(50) NOT NULL,
  `track_name` varchar(200) DEFAULT NULL,
  `artist` varchar(200) DEFAULT NULL,
  `album` varchar(200) DEFAULT NULL,
  `valence` float DEFAULT NULL,
  `energy` float DEFAULT NULL,
  `danceability` float DEFAULT NULL,
  PRIMARY KEY (`spotify_track_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `SpotifyTracks`
--

LOCK TABLES `SpotifyTracks` WRITE;
/*!40000 ALTER TABLE `SpotifyTracks` DISABLE KEYS */;
/*!40000 ALTER TABLE `SpotifyTracks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Tracks`
--

DROP TABLE IF EXISTS `Tracks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Tracks` (
  `track_id` char(36) NOT NULL,
  `playlist_id` char(36) DEFAULT NULL,
  `spotify_track_id` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`track_id`),
  KEY `playlist_id` (`playlist_id`),
  KEY `spotify_track_id` (`spotify_track_id`),
  CONSTRAINT `Tracks_ibfk_1` FOREIGN KEY (`playlist_id`) REFERENCES `Playlists` (`playlist_id`),
  CONSTRAINT `Tracks_ibfk_2` FOREIGN KEY (`spotify_track_id`) REFERENCES `SpotifyTracks` (`spotify_track_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Tracks`
--

LOCK TABLES `Tracks` WRITE;
/*!40000 ALTER TABLE `Tracks` DISABLE KEYS */;
/*!40000 ALTER TABLE `Tracks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Users`
--

DROP TABLE IF EXISTS `Users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Users` (
  `user_id` char(36) NOT NULL,
  `name` varchar(50) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `date_of_birth` date DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `is_admin` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`name`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Users`
--

LOCK TABLES `Users` WRITE;
/*!40000 ALTER TABLE `Users` DISABLE KEYS */;
INSERT INTO `Users` VALUES ('088eb93b-8cc3-4b8f-939f-0637b2110cb7','alex','alex@moodtune.com.au','$2b$10$7qSd3wXTjty7iQ9MEWu.w.9yszprXfKcGN6hk8fEgMq5YPoigXTYy','2025-05-17 23:53:34',NULL,NULL,NULL,0),('7b7906d1-4733-4404-9ec5-f397d8ea4fd4','admin2','admin@gmail.com','$2b$10$vU.QpLa8AoSXQTOhNbrOJ.dhghp0.Y3wybdUvpU.AyUUXKIJNM05e','2025-05-18 00:03:54',NULL,NULL,NULL,0),('bac9cfa3-b91d-4e01-ad93-ccb2f42573ff','admin3','admin2@gmail.com','$2b$10$00A3RG8P2bEgusGxU8XG5OKAWwoXd/8EnsUG2CEmxMS0Hv2KioiQC','2025-05-18 00:26:01',NULL,NULL,NULL,0),('e24fe9b6-e959-41cf-823d-0c3f902ddbd4','admin','admin@moodtune.com.au','$2b$10$bQM4y7QJBXWMeO2ZGoWv/eSY9jdf28dWeZLiHB1P7e8TYRubUuvye','2025-05-16 06:00:36',NULL,NULL,NULL,0);
/*!40000 ALTER TABLE `Users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-06-10  8:30:07
