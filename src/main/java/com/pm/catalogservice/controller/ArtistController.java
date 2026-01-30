package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.dto.response.PageResponse;
import com.pm.catalogservice.service.ArtistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/artists")
@RequiredArgsConstructor
public class ArtistController {
    
    private final ArtistService artistService;
    
    @GetMapping("/{id}")
    public ResponseEntity<ArtistDto> getArtistById(@PathVariable Long id) {
        return ResponseEntity.ok(artistService.getArtistById(id));
    }
    
    @GetMapping("/{id}/albums")
    public ResponseEntity<List<AlbumShortDto>> getArtistAlbums(@PathVariable Long id) {
        return ResponseEntity.ok(artistService.getArtistAlbums(id));
    }
    
    @GetMapping("/{id}/top-tracks")
    public ResponseEntity<List<TrackDto>> getArtistTopTracks(@PathVariable Long id) {
        return ResponseEntity.ok(artistService.getArtistTopTracks(id));
    }
    
    @GetMapping("/popular")
    public ResponseEntity<List<ArtistShortDto>> getPopularArtists() {
        return ResponseEntity.ok(artistService.getPopularArtists());
    }
}
