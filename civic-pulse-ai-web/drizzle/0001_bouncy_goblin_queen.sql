CREATE TABLE `analytics_events` (
	`id` int AUTO_INCREMENT NOT NULL,
	`domain` varchar(50) NOT NULL,
	`eventType` varchar(100) NOT NULL,
	`eventData` json NOT NULL,
	`source` varchar(100),
	`externalId` varchar(255),
	`processedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analytics_events_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `anomalies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`domain` varchar(50) NOT NULL,
	`metricName` varchar(100) NOT NULL,
	`anomalyType` varchar(50) NOT NULL,
	`severity` enum('low','medium','high','critical') NOT NULL,
	`description` text,
	`detectedValue` decimal(10,2),
	`expectedValue` decimal(10,2),
	`detectedAt` timestamp NOT NULL DEFAULT (now()),
	`acknowledged` int DEFAULT 0,
	`acknowledgedBy` int,
	`acknowledgedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `anomalies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chat_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sessionId` varchar(64) NOT NULL,
	`userMessage` text NOT NULL,
	`assistantResponse` text,
	`domain` varchar(50),
	`tokensUsed` int,
	`responseTime` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chat_history_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `kpi_snapshots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`domain` varchar(50) NOT NULL,
	`metricName` varchar(100) NOT NULL,
	`metricValue` decimal(10,2) NOT NULL,
	`unit` varchar(50),
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`source` varchar(100),
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `kpi_snapshots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `predictions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`domain` varchar(50) NOT NULL,
	`metricName` varchar(100) NOT NULL,
	`forecastDate` datetime NOT NULL,
	`predictedValue` decimal(10,2) NOT NULL,
	`confidenceInterval` decimal(5,2),
	`lowerBound` decimal(10,2),
	`upperBound` decimal(10,2),
	`modelVersion` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `predictions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recommendations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`domain` varchar(50) NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`actionType` varchar(50) NOT NULL,
	`priority` enum('low','medium','high','critical') NOT NULL,
	`confidence` decimal(5,2),
	`relatedMetrics` json,
	`suggestedAction` text,
	`status` enum('pending','in_progress','completed','dismissed') DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `recommendations_id` PRIMARY KEY(`id`)
);
