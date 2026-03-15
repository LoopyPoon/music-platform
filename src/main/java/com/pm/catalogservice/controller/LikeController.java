package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.TrackDto;
import com.pm.catalogservice.service.LikeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/likes")
@RequiredArgsConstructor
public class LikeController {

    private final LikeService likeService;

    @PostMapping("/tracks/{trackId}")
    public ResponseEntity<Void> likeTrack(
            @PathVariable Long trackId,
            @AuthenticationPrincipal Jwt jwt) {
        likeService.likeTrack(jwt.getSubject(), trackId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/tracks/{trackId}")
    public ResponseEntity<Void> unlikeTrack(
            @PathVariable Long trackId,
            @AuthenticationPrincipal Jwt jwt) {
        likeService.unlikeTrack(jwt.getSubject(), trackId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/tracks")
    public ResponseEntity<List<TrackDto>> getLikedTracks(
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(likeService.getLikedTracks(jwt.getSubject()));
    }

    @GetMapping("/tracks/{trackId}/status")
    public ResponseEntity<Map<String, Boolean>> isLiked(
            @PathVariable Long trackId,
            @AuthenticationPrincipal Jwt jwt) {
        boolean liked = likeService.isLiked(jwt.getSubject(), trackId);
        return ResponseEntity.ok(Map.of("liked", liked));
    }
}