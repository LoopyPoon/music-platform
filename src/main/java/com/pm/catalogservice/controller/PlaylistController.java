package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.dto.request.*;
import com.pm.catalogservice.service.PlaylistService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/playlists")
@RequiredArgsConstructor
public class PlaylistController {
    
    private final PlaylistService playlistService;
    
    @GetMapping("/{id}")
    public ResponseEntity<PlaylistDto> getPlaylistById(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt != null ? jwt.getSubject() : null;
        return ResponseEntity.ok(playlistService.getPlaylistById(id, userId));
    }
    
    @GetMapping("/my")
    public ResponseEntity<List<PlaylistShortDto>> getMyPlaylists(
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(playlistService.getUserPlaylists(jwt.getSubject()));
    }
    
    @PostMapping
    public ResponseEntity<PlaylistDto> createPlaylist(
            @Valid @RequestBody CreatePlaylistRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(playlistService.createPlaylist(request, jwt.getSubject()));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<PlaylistDto> updatePlaylist(
            @PathVariable Long id,
            @Valid @RequestBody UpdatePlaylistRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(playlistService.updatePlaylist(id, request, jwt.getSubject()));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePlaylist(
            @PathVariable Long id,
            @AuthenticationPrincipal Jwt jwt) {
        playlistService.deletePlaylist(id, jwt.getSubject());
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/{id}/tracks")
    public ResponseEntity<PlaylistDto> addTrackToPlaylist(
            @PathVariable Long id,
            @Valid @RequestBody AddTrackToPlaylistRequest request,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(playlistService.addTrackToPlaylist(id, request, jwt.getSubject()));
    }
    
    @DeleteMapping("/{playlistId}/tracks/{trackId}")
    public ResponseEntity<PlaylistDto> removeTrackFromPlaylist(
            @PathVariable Long playlistId,
            @PathVariable Long trackId,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(
            playlistService.removeTrackFromPlaylist(playlistId, trackId, jwt.getSubject()));
    }

    @PostMapping("/{id}/cover")
    public ResponseEntity<PlaylistDto> uploadPlaylistCover(
            @PathVariable Long id,
            @RequestParam("cover") MultipartFile cover,
            @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(playlistService.uploadCover(id, cover, jwt.getSubject()));
    }
}
