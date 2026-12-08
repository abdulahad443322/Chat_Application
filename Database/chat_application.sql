-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 08, 2026 at 05:12 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `chat_application`
--

-- --------------------------------------------------------

--
-- Table structure for table `channels`
--

CREATE TABLE `channels` (
  `id` int(11) NOT NULL,
  `channel_name` varchar(100) NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `channels`
--

INSERT INTO `channels` (`id`, `channel_name`, `created_by`, `created_at`) VALUES
(2, 'General', 4, '2026-12-06 10:36:02'),
(4, 'abc', 4, '2026-12-08 15:54:22');

-- --------------------------------------------------------

--
-- Table structure for table `channel_invitations`
--

CREATE TABLE `channel_invitations` (
  `id` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `invited_by` int(11) NOT NULL,
  `invited_user_id` int(11) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `channel_invitations`
--

INSERT INTO `channel_invitations` (`id`, `channel_id`, `invited_by`, `invited_user_id`, `status`, `created_at`) VALUES
(1, 2, 4, 5, 'accepted', '2026-12-06 11:08:12'),
(2, 2, 4, 7, 'accepted', '2026-12-08 13:32:57'),
(3, 2, 4, 8, 'accepted', '2026-12-08 15:39:52'),
(4, 4, 4, 8, 'accepted', '2026-12-08 15:54:32');

-- --------------------------------------------------------

--
-- Table structure for table `channel_members`
--

CREATE TABLE `channel_members` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `channel_members`
--

INSERT INTO `channel_members` (`id`, `user_id`, `channel_id`, `joined_at`) VALUES
(3, 4, 2, '2026-12-06 10:36:02'),
(5, 5, 2, '2026-12-06 11:10:57'),
(6, 7, 2, '2026-12-08 13:33:14'),
(7, 8, 2, '2026-12-08 15:40:03'),
(8, 4, 4, '2026-12-08 15:54:22'),
(9, 8, 4, '2026-12-08 15:54:35');

-- --------------------------------------------------------

--
-- Table structure for table `channel_message_reads`
--

CREATE TABLE `channel_message_reads` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `channel_id` int(11) NOT NULL,
  `last_read_message_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `channel_message_reads`
--

INSERT INTO `channel_message_reads` (`id`, `user_id`, `channel_id`, `last_read_message_id`) VALUES
(1, 8, 2, 24),
(2, 4, 2, 24),
(3, 4, 4, 27),
(4, 8, 4, 27),
(5, 7, 2, 24);

-- --------------------------------------------------------

--
-- Table structure for table `direct_message_reads`
--

CREATE TABLE `direct_message_reads` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `other_user_id` int(11) NOT NULL,
  `last_read_message_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `direct_message_reads`
--

INSERT INTO `direct_message_reads` (`id`, `user_id`, `other_user_id`, `last_read_message_id`) VALUES
(1, 8, 7, 19),
(2, 8, 4, 26),
(3, 4, 7, 18),
(4, 4, 5, 7),
(5, 4, 8, 26),
(6, 7, 4, 18),
(7, 7, 8, 19);

-- --------------------------------------------------------

--
-- Table structure for table `hidden_direct_chats`
--

CREATE TABLE `hidden_direct_chats` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `other_user_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `hidden_direct_chats`
--

INSERT INTO `hidden_direct_chats` (`id`, `user_id`, `other_user_id`) VALUES
(1, 7, 8);

-- --------------------------------------------------------

--
-- Table structure for table `hidden_messages`
--

CREATE TABLE `hidden_messages` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `message_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `hidden_messages`
--

INSERT INTO `hidden_messages` (`id`, `user_id`, `message_id`) VALUES
(3, 7, 6),
(4, 7, 19),
(2, 7, 22),
(1, 7, 23);

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) DEFAULT NULL,
  `channel_id` int(11) DEFAULT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `sender_id`, `receiver_id`, `channel_id`, `message`, `created_at`) VALUES
(3, 5, 4, NULL, 'string', '2026-12-06 11:20:47'),
(4, 5, NULL, 2, 'string', '2026-12-06 11:21:11'),
(5, 5, NULL, 2, 'hello', '2026-12-07 16:13:52'),
(6, 5, NULL, 2, 'hi', '2026-12-07 16:13:54'),
(7, 5, 4, NULL, 'kese ho', '2026-12-07 16:28:31'),
(8, 4, 7, NULL, 'hello paayen', '2026-12-08 13:38:24'),
(9, 7, 4, NULL, 'hanji jnaab', '2026-12-08 13:38:38'),
(10, 7, 4, NULL, 'kya haal', '2026-12-08 13:40:43'),
(11, 4, 7, NULL, 'theek', '2026-12-08 13:40:58'),
(12, 7, 4, NULL, 'ok', '2026-12-08 13:42:21'),
(13, 7, 4, NULL, 'aap sunao', '2026-12-08 13:43:34'),
(14, 4, 7, NULL, 'ma b theek', '2026-12-08 13:44:52'),
(15, 7, 4, NULL, 'nice', '2026-12-08 13:46:43'),
(16, 7, 4, NULL, 'ok', '2026-12-08 13:47:30'),
(18, 4, 7, NULL, 'kuch nai', '2026-12-08 14:35:16'),
(19, 8, 7, NULL, 'hello', '2026-12-08 15:28:59'),
(20, 4, 8, NULL, 'hello', '2026-12-08 15:32:38'),
(21, 8, 4, NULL, 'hi', '2026-12-08 15:35:30'),
(22, 8, NULL, 2, 'hello', '2026-12-08 15:43:24'),
(23, 4, NULL, 2, 'hi', '2026-12-08 15:43:35'),
(24, 4, NULL, 2, 'g  ', '2026-12-08 15:52:43'),
(25, 4, 8, NULL, 'hi', '2026-12-08 15:53:06'),
(26, 4, 8, NULL, 'hi', '2026-12-08 15:53:13'),
(27, 8, NULL, 4, 'g bhaya', '2026-12-08 15:54:40');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password`, `created_at`) VALUES
(4, 'asad', 'asad@gmail.com', '$argon2id$v=19$m=65536,t=3,p=4$htAaw9jbOyek1FqLMaY0xg$artvzRLU/l+Zpewc/W9z3nK9HoeWIhuZthzsB3zqijo', '2026-12-06 09:47:38'),
(5, 'ali', 'ali@gmail.com', '$argon2id$v=19$m=65536,t=3,p=4$6J1zrnVuLWXMmVMKQeh9Dw$0cSnt4Boe1p+NlzEG97aYkk+8jJqNip6gEbjbD8ZI7g', '2026-12-06 11:05:53'),
(7, 'ahmad', 'ahmad@gmail.com', '$argon2id$v=19$m=65536,t=3,p=4$xfjfm5NSKkXIWasVotT6Xw$CE9DfJtCLxT7J7lfwgFw4lHVFUJTuFYOL1RAYBic7vw', '2026-12-07 15:56:54'),
(8, 'ahad', 'ahad@gmail.com', '$argon2id$v=19$m=65536,t=3,p=4$zLmX8v6fM8aY8z7HGCOkdA$+CCWVEMsu+EOaE8a9enQcvxfnvZ77AVQ5BX5sDfv8pI', '2026-12-08 15:19:16');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `channels`
--
ALTER TABLE `channels`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `channel_invitations`
--
ALTER TABLE `channel_invitations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `channel_id` (`channel_id`),
  ADD KEY `invited_by` (`invited_by`),
  ADD KEY `invited_user_id` (`invited_user_id`);

--
-- Indexes for table `channel_members`
--
ALTER TABLE `channel_members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`channel_id`),
  ADD KEY `channel_id` (`channel_id`);

--
-- Indexes for table `channel_message_reads`
--
ALTER TABLE `channel_message_reads`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`channel_id`),
  ADD KEY `channel_id` (`channel_id`),
  ADD KEY `last_read_message_id` (`last_read_message_id`),
  ADD KEY `ix_channel_message_reads_id` (`id`);

--
-- Indexes for table `direct_message_reads`
--
ALTER TABLE `direct_message_reads`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`other_user_id`),
  ADD KEY `other_user_id` (`other_user_id`),
  ADD KEY `last_read_message_id` (`last_read_message_id`),
  ADD KEY `ix_direct_message_reads_id` (`id`);

--
-- Indexes for table `hidden_direct_chats`
--
ALTER TABLE `hidden_direct_chats`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`other_user_id`),
  ADD KEY `other_user_id` (`other_user_id`),
  ADD KEY `ix_hidden_direct_chats_id` (`id`);

--
-- Indexes for table `hidden_messages`
--
ALTER TABLE `hidden_messages`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`message_id`),
  ADD KEY `message_id` (`message_id`),
  ADD KEY `ix_hidden_messages_id` (`id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sender_id` (`sender_id`),
  ADD KEY `receiver_id` (`receiver_id`),
  ADD KEY `channel_id` (`channel_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `channels`
--
ALTER TABLE `channels`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `channel_invitations`
--
ALTER TABLE `channel_invitations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `channel_members`
--
ALTER TABLE `channel_members`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `channel_message_reads`
--
ALTER TABLE `channel_message_reads`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `direct_message_reads`
--
ALTER TABLE `direct_message_reads`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `hidden_direct_chats`
--
ALTER TABLE `hidden_direct_chats`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `hidden_messages`
--
ALTER TABLE `hidden_messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `channels`
--
ALTER TABLE `channels`
  ADD CONSTRAINT `channels_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `channel_invitations`
--
ALTER TABLE `channel_invitations`
  ADD CONSTRAINT `channel_invitations_ibfk_1` FOREIGN KEY (`channel_id`) REFERENCES `channels` (`id`),
  ADD CONSTRAINT `channel_invitations_ibfk_2` FOREIGN KEY (`invited_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `channel_invitations_ibfk_3` FOREIGN KEY (`invited_user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `channel_members`
--
ALTER TABLE `channel_members`
  ADD CONSTRAINT `channel_members_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `channel_members_ibfk_2` FOREIGN KEY (`channel_id`) REFERENCES `channels` (`id`);

--
-- Constraints for table `channel_message_reads`
--
ALTER TABLE `channel_message_reads`
  ADD CONSTRAINT `channel_message_reads_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `channel_message_reads_ibfk_2` FOREIGN KEY (`channel_id`) REFERENCES `channels` (`id`),
  ADD CONSTRAINT `channel_message_reads_ibfk_3` FOREIGN KEY (`last_read_message_id`) REFERENCES `messages` (`id`);

--
-- Constraints for table `direct_message_reads`
--
ALTER TABLE `direct_message_reads`
  ADD CONSTRAINT `direct_message_reads_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `direct_message_reads_ibfk_2` FOREIGN KEY (`other_user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `direct_message_reads_ibfk_3` FOREIGN KEY (`last_read_message_id`) REFERENCES `messages` (`id`);

--
-- Constraints for table `hidden_direct_chats`
--
ALTER TABLE `hidden_direct_chats`
  ADD CONSTRAINT `hidden_direct_chats_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `hidden_direct_chats_ibfk_2` FOREIGN KEY (`other_user_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `hidden_messages`
--
ALTER TABLE `hidden_messages`
  ADD CONSTRAINT `hidden_messages_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `hidden_messages_ibfk_2` FOREIGN KEY (`message_id`) REFERENCES `messages` (`id`);

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `messages_ibfk_3` FOREIGN KEY (`channel_id`) REFERENCES `channels` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
