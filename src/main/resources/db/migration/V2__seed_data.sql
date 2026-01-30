-- Insert Genres
INSERT INTO genres (name, slug, color) VALUES
('Pop', 'pop', '#E91E63'),
('Hip-Hop', 'hip-hop', '#FF5722'),
('Rock', 'rock', '#9C27B0'),
('Electronic', 'electronic', '#00BCD4'),
('R&B', 'r-and-b', '#3F51B5'),
('Jazz', 'jazz', '#795548'),
('Classical', 'classical', '#607D8B'),
('Indie', 'indie', '#4CAF50'),
('Metal', 'metal', '#212121'),
('Country', 'country', '#FFC107');

-- Insert Artists
INSERT INTO artists (name, bio, monthly_listeners, is_verified) VALUES
('The Weeknd', 'Canadian singer, songwriter, and record producer known for his sonic versatility.', 85000000, true),
('Travis Scott', 'American rapper, singer, songwriter, and record producer.', 52000000, true),
('Dua Lipa', 'English singer and songwriter known for her disco-influenced pop music.', 67000000, true),
('Kendrick Lamar', 'American rapper and songwriter, widely regarded as one of the most influential hip hop artists.', 45000000, true),
('Billie Eilish', 'American singer and songwriter known for her distinctive style.', 78000000, true),
('Arctic Monkeys', 'English rock band formed in Sheffield in 2002.', 38000000, true),
('Drake', 'Canadian rapper, singer, and songwriter.', 91000000, true),
('Taylor Swift', 'American singer-songwriter known for narrative songs about her personal life.', 95000000, true),
('Post Malone', 'American rapper, singer, and songwriter known for blending genres.', 55000000, true),
('Imagine Dragons', 'American pop rock band from Las Vegas.', 62000000, true);

-- Link Artists to Genres
INSERT INTO artist_genres (artist_id, genre_id) VALUES
(1, 1), (1, 5),  -- The Weeknd: Pop, R&B
(2, 2),          -- Travis Scott: Hip-Hop
(3, 1),          -- Dua Lipa: Pop
(4, 2),          -- Kendrick Lamar: Hip-Hop
(5, 1), (5, 4),  -- Billie Eilish: Pop, Electronic
(6, 3), (6, 8),  -- Arctic Monkeys: Rock, Indie
(7, 2), (7, 1),  -- Drake: Hip-Hop, Pop
(8, 1), (8, 10), -- Taylor Swift: Pop, Country
(9, 2), (9, 1),  -- Post Malone: Hip-Hop, Pop
(10, 3), (10, 1); -- Imagine Dragons: Rock, Pop

-- Insert Albums
INSERT INTO albums (title, artist_id, release_date, album_type) VALUES
('After Hours', 1, '2020-03-20', 'ALBUM'),
('Dawn FM', 1, '2022-01-07', 'ALBUM'),
('ASTROWORLD', 2, '2018-08-03', 'ALBUM'),
('Future Nostalgia', 3, '2020-03-27', 'ALBUM'),
('DAMN.', 4, '2017-04-14', 'ALBUM'),
('Happier Than Ever', 5, '2021-07-30', 'ALBUM'),
('AM', 6, '2013-09-09', 'ALBUM'),
('Scorpion', 7, '2018-06-29', 'ALBUM'),
('1989', 8, '2014-10-27', 'ALBUM'),
('Hollywood''s Bleeding', 9, '2019-09-06', 'ALBUM'),
('Evolve', 10, '2017-06-23', 'ALBUM');

-- Insert Tracks (sample tracks for each album)
-- After Hours
INSERT INTO tracks (title, artist_id, album_id, track_number, duration_ms, is_explicit, play_count) VALUES
('Alone Again', 1, 1, 1, 250000, false, 450000000),
('Too Late', 1, 1, 2, 240000, true, 380000000),
('Hardest To Love', 1, 1, 3, 213000, false, 320000000),
('Scared To Live', 1, 1, 4, 191000, false, 290000000),
('Snowchild', 1, 1, 5, 247000, true, 350000000),
('Escape From LA', 1, 1, 6, 356000, true, 280000000),
('Heartless', 1, 1, 7, 200000, true, 520000000),
('Faith', 1, 1, 8, 284000, true, 310000000),
('Blinding Lights', 1, 1, 9, 200000, false, 3500000000),
('In Your Eyes', 1, 1, 10, 238000, false, 680000000),
('Save Your Tears', 1, 1, 11, 215000, false, 2800000000),
('After Hours', 1, 1
