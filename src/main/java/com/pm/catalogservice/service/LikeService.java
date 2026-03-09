package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.TrackDto;
import com.pm.catalogservice.mapper.TrackMapper;
import com.pm.catalogservice.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LikeService {

    private final JdbcTemplate jdbcTemplate;
    private final TrackRepository trackRepository;
    private final TrackMapper trackMapper;

    @Transactional
    public void likeTrack(String userId, Long trackId) {
        jdbcTemplate.update(
                "INSERT INTO user_liked_tracks (user_id, track_id) VALUES (?, ?) ON CONFLICT DO NOTHING",
                userId, trackId);
    }

    @Transactional
    public void unlikeTrack(String userId, Long trackId) {
        jdbcTemplate.update(
                "DELETE FROM user_liked_tracks WHERE user_id = ? AND track_id = ?",
                userId, trackId);
    }

    @Transactional(readOnly = true)
    public List<TrackDto> getLikedTracks(String userId) {
        List<Long> trackIds = jdbcTemplate.queryForList(
                "SELECT track_id FROM user_liked_tracks WHERE user_id = ? ORDER BY liked_at DESC",
                Long.class, userId);

        if (trackIds.isEmpty()) return List.of();

        return trackRepository.findAllById(trackIds).stream()
                .map(trackMapper::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public boolean isLiked(String userId, Long trackId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM user_liked_tracks WHERE user_id = ? AND track_id = ?",
                Integer.class, userId, trackId);
        return count != null && count > 0;
    }
}