-- ==================== GENRES ====================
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
('Country', 'country', '#FFC107')
ON CONFLICT DO NOTHING;

-- ==================== ARTISTS ====================
INSERT INTO artists (name, bio, monthly_listeners, is_verified) VALUES
('The Weeknd', 'Canadian singer and songwriter.', 85000000, true),
('Travis Scott', 'American rapper and producer.', 52000000, true),
('Dua Lipa', 'English singer and songwriter.', 67000000, true),
('Kendrick Lamar', 'American rapper and songwriter.', 45000000, true),
('Billie Eilish', 'American singer and songwriter.', 78000000, true),
('Arctic Monkeys', 'English rock band from Sheffield.', 38000000, true),
('Drake', 'Canadian rapper and singer.', 91000000, true),
('Taylor Swift', 'American singer-songwriter.', 95000000, true),
('Post Malone', 'American rapper and singer.', 55000000, true),
('Imagine Dragons', 'American pop rock band.', 62000000, true)
ON CONFLICT DO NOTHING;

-- ==================== ARTIST ↔ GENRE ====================
INSERT INTO artist_genres (artist_id, genre_id) VALUES
(1, 1), (1, 5),
(2, 2),
(3, 1),
(4, 2),
(5, 1), (5, 4),
(6, 3), (6, 8),
(7, 2), (7, 1),
(8, 1), (8, 10),
(9, 2), (9, 1),
(10, 3), (10, 1)
ON CONFLICT DO NOTHING;

-- ==================== ALBUMS ====================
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
('Hollywoods Bleeding', 9, '2019-09-06', 'ALBUM'),
('Evolve', 10, '2017-06-23', 'ALBUM')
ON CONFLICT DO NOTHING;

-- НЕ вставляем треки! Они будут загружены через /admin/upload с реальными MP3