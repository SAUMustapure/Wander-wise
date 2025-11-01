
-- Create database and use it

CREATE DATABASE WanderWise1;
USE WanderWise1;


-- USERS TABLE
CREATE TABLE Users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    F_name VARCHAR(50) NOT NULL,
    L_name VARCHAR(50) NOT NULL,
    Name VARCHAR(100) GENERATED ALWAYS AS (CONCAT(F_name, ' ', L_name)) STORED,
    DOB DATE,
    Passport_no VARCHAR(20) UNIQUE,
    Gmail VARCHAR(100) UNIQUE,
    Password VARBINARY(255) NOT NULL,
    Phone_number VARCHAR(20),
    Created_date DATE DEFAULT (CURRENT_DATE),
    Preferences TEXT,
    CONSTRAINT chk_email CHECK (Gmail LIKE '%@%.%')
);

ALTER TABLE Users
ADD COLUMN Password VARCHAR(255) NOT NULL AFTER Gmail;


-- LOCATION TABLE

CREATE TABLE LOCATION (
    location_id INT PRIMARY KEY AUTO_INCREMENT,
    city_name VARCHAR(100) NOT NULL,
    country_name VARCHAR(100) NOT NULL,
    region_state VARCHAR(100),
    latitude DECIMAL(9,6),
    longitude DECIMAL(9,6),
    timezone VARCHAR(50),
    currency VARCHAR(10) DEFAULT 'USD',
    activities TEXT,
    CONSTRAINT chk_latitude CHECK (latitude BETWEEN -90 AND 90),
    CONSTRAINT chk_longitude CHECK (longitude BETWEEN -180 AND 180)
);


-- TRIP TABLE

CREATE TABLE TRIP (
    trip_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_cost DECIMAL(10,2) DEFAULT 0.00,
    FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT chk_trip_dates CHECK (end_date >= start_date)
);


-- FLIGHT TABLE

CREATE TABLE FLIGHT (
    flight_id INT PRIMARY KEY AUTO_INCREMENT,
    flight_no VARCHAR(20) NOT NULL,
    airline_name VARCHAR(100) NOT NULL,
    dept_airport VARCHAR(100) NOT NULL,
    arr_airport VARCHAR(100) NOT NULL,
    dept_date_time DATETIME NOT NULL,
    arr_date_time DATETIME NOT NULL,
    seat_class ENUM('Economy', 'Premium Economy', 'Business', 'First') DEFAULT 'Economy',
    status VARCHAR(50) DEFAULT 'Scheduled',
    price DECIMAL(10,2) NOT NULL,
    trip_id INT,
    FOREIGN KEY (trip_id) REFERENCES TRIP(trip_id) ON DELETE CASCADE,
    CONSTRAINT chk_flight_times CHECK (arr_date_time > dept_date_time)
);


-- HOTELS TABLE

CREATE TABLE HOTELS (
    Hotel_ID INT PRIMARY KEY AUTO_INCREMENT,
    Hotel_name VARCHAR(100) NOT NULL,
    Address VARCHAR(255),
    Location_ID INT,
    Trip_ID INT,
    price_per_night DECIMAL(10,2) NOT NULL,
    no_of_guests INT DEFAULT 1,
    check_in_date DATE NOT NULL,
    check_out_date DATE NOT NULL,
    Room_type VARCHAR(50),
    status VARCHAR(50) DEFAULT 'Pending',
    Rating DECIMAL(3,2),
    Std_google_review TEXT,
    booking_ref VARCHAR(50) UNIQUE,
    amenities TEXT,
    Location VARCHAR(100),
    State VARCHAR(100),
    Country VARCHAR(100),
    Pin_Code VARCHAR(20),
    FOREIGN KEY (Location_ID) REFERENCES LOCATION(location_id) ON DELETE SET NULL,
    FOREIGN KEY (Trip_ID) REFERENCES TRIP(trip_id) ON DELETE CASCADE,
    CONSTRAINT chk_hotel_dates CHECK (check_out_date > check_in_date),
    CONSTRAINT chk_rating CHECK (Rating BETWEEN 0 AND 5),
    CONSTRAINT chk_guests CHECK (no_of_guests > 0)
);

-- ACTIVITY TABLE

CREATE TABLE ACTIVITY (
    activity_id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT,
    location_id INT,
    activity_name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50),
    price DECIMAL(10,2) DEFAULT 0.00,
    duration VARCHAR(50),
    scheduled_date DATE,
    scheduled_time TIME,
    booking_required BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (trip_id) REFERENCES TRIP(trip_id) ON DELETE CASCADE,
    FOREIGN KEY (location_id) REFERENCES LOCATION(location_id) ON DELETE SET NULL
);

-- TRIGGERS

DELIMITER //

CREATE TRIGGER update_trip_cost_after_flight_insert
AFTER INSERT ON FLIGHT
FOR EACH ROW
BEGIN
    IF NEW.trip_id IS NOT NULL THEN
        UPDATE TRIP 
        SET total_cost = total_cost + NEW.price 
        WHERE trip_id = NEW.trip_id;
    END IF;
END//

CREATE TRIGGER update_trip_cost_after_flight_update
AFTER UPDATE ON FLIGHT
FOR EACH ROW
BEGIN
    IF NEW.trip_id IS NOT NULL THEN
        UPDATE TRIP 
        SET total_cost = total_cost - OLD.price + NEW.price 
        WHERE trip_id = NEW.trip_id;
    END IF;
END//

CREATE TRIGGER update_trip_cost_after_flight_delete
AFTER DELETE ON FLIGHT
FOR EACH ROW
BEGIN
    IF OLD.trip_id IS NOT NULL THEN
        UPDATE TRIP 
        SET total_cost = total_cost - OLD.price 
        WHERE trip_id = OLD.trip_id;
    END IF;
END//

DELIMITER ;


-- FUNCTION: Calculate Age

DELIMITER //
CREATE FUNCTION calculate_age(dob DATE)
RETURNS INT
DETERMINISTIC
BEGIN
    RETURN TIMESTAMPDIFF(YEAR, dob, CURDATE());
END//
DELIMITER ;


-- PROCEDURE: Get Trip Summary

DELIMITER //
CREATE PROCEDURE get_trip_summary(IN p_trip_id INT)
BEGIN
    SELECT 
        t.trip_id,
        u.Name AS user_name,
        t.start_date,
        t.end_date,
        DATEDIFF(t.end_date, t.start_date) AS duration_days,
        t.total_cost,
        COUNT(DISTINCT f.flight_id) AS num_flights,
        COUNT(DISTINCT h.Hotel_ID) AS num_hotels,
        COUNT(DISTINCT a.activity_id) AS num_activities
    FROM TRIP t
    JOIN Users u ON t.user_id = u.user_id
    LEFT JOIN FLIGHT f ON t.trip_id = f.trip_id
    LEFT JOIN HOTELS h ON t.trip_id = h.Trip_ID
    LEFT JOIN ACTIVITY a ON t.trip_id = a.trip_id
    WHERE t.trip_id = p_trip_id
    GROUP BY t.trip_id, u.Name, t.start_date, t.end_date, t.total_cost;
END//
DELIMITER ;

-- Add indexes for faster search
CREATE INDEX idx_city_name ON LOCATION(city_name);
CREATE INDEX idx_country_name ON LOCATION(country_name);
CREATE INDEX idx_airline_name ON FLIGHT(airline_name);
CREATE INDEX idx_hotel_name ON HOTELS(Hotel_name);
CREATE INDEX idx_activity_name ON ACTIVITY(activity_name);

-- Create a unified search view for Flights, Hotels, and Activities
CREATE OR REPLACE VIEW SEARCH_VIEW AS
SELECT 
    f.flight_id AS item_id,
    f.flight_no AS name,
    'Flight' AS category,
    f.price,
    f.dept_airport AS location,
    f.dept_date_time AS start_time,
    f.arr_date_time AS end_time
FROM FLIGHT f
UNION ALL
SELECT 
    h.Hotel_ID AS item_id,
    h.Hotel_name AS name,
    'Hotel' AS category,
    h.price_per_night AS price,
    l.city_name AS location,
    h.check_in_date AS start_time,
    h.check_out_date AS end_time
FROM HOTELS h
JOIN LOCATION l ON h.Location_ID = l.location_id
UNION ALL
SELECT 
    a.activity_id AS item_id,
    a.activity_name AS name,
    'Activity' AS category,
    a.price,
    l.city_name AS location,
    a.scheduled_date AS start_time,
    NULL AS end_time
FROM ACTIVITY a
JOIN LOCATION l ON a.location_id = l.location_id;

