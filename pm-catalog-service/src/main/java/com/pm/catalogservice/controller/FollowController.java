package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.ArtistShortDto;
import com.pm.catalogservice.service.FollowService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

// catalog: FollowController.java
@RestController
@RequestMapping("/api/follows")
@RequiredArgsConstructor
public class FollowController {

    private final FollowService followService;

    @PostMapping("/artists/{artistId}")
    public ResponseEntity<Void> followArtist(
            @PathVariable Long artistId,
            @AuthenticationPrincipal Jwt jwt) {
        followService.followArtist(jwt.getSubject(), artistId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/artists/{artistId}")
    public ResponseEntity<Void> unfollowArtist(
            @PathVariable Long artistId,
            @AuthenticationPrincipal Jwt jwt) {
        followService.unfollowArtist(jwt.getSubject(), artistId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/artists")
    public ResponseEntity<List<ArtistShortDto>> getFollowedArtists(
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(followService.getFollowedArtists(jwt.getSubject()));
    }

    @GetMapping("/artists/{artistId}/status")
    public ResponseEntity<Map<String, Boolean>> isFollowing(
            @PathVariable Long artistId,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(Map.of("following",
                followService.isFollowing(jwt.getSubject(), artistId)));
    }
}