package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.ArtistShortDto;
import com.pm.catalogservice.mapper.ArtistMapper;
import com.pm.catalogservice.repository.ArtistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

// catalog: FollowService.java
@Service
@RequiredArgsConstructor
public class FollowService {

    private final JdbcTemplate jdbcTemplate;
    private final ArtistRepository artistRepository;
    private final ArtistMapper artistMapper;

    @Transactional
    public void followArtist(String userId, Long artistId) {
        jdbcTemplate.update(
                "INSERT INTO user_followed_artists (user_id, artist_id) VALUES (?, ?) ON CONFLICT DO NOTHING",
                userId, artistId);
    }

    @Transactional
    public void unfollowArtist(String userId, Long artistId) {
        jdbcTemplate.update(
                "DELETE FROM user_followed_artists WHERE user_id = ? AND artist_id = ?",
                userId, artistId);
    }

    @Transactional(readOnly = true)
    public List<ArtistShortDto> getFollowedArtists(String userId) {
        List<Long> artistIds = jdbcTemplate.queryForList(
                "SELECT artist_id FROM user_followed_artists WHERE user_id = ? ORDER BY followed_at DESC",
                Long.class, userId);

        if (artistIds.isEmpty()) return List.of();

        return artistRepository.findAllById(artistIds).stream()
                .map(artistMapper::toShortDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public boolean isFollowing(String userId, Long artistId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM user_followed_artists WHERE user_id = ? AND artist_id = ?",
                Integer.class, userId, artistId);
        return count != null && count > 0;
    }
}