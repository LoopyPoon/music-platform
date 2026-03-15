package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.GenreDto;
import com.pm.catalogservice.dto.TrackDto;
import com.pm.catalogservice.dto.response.PageResponse;
import com.pm.catalogservice.service.GenreService;
import com.pm.catalogservice.service.TrackService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/genres")
@RequiredArgsConstructor
public class GenreController {
    
    private final GenreService genreService;
    private final TrackService trackService;
    
    @GetMapping
    public ResponseEntity<List<GenreDto>> getAllGenres() {
        return ResponseEntity.ok(genreService.getAllGenres());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<GenreDto> getGenreById(@PathVariable Long id) {
        return ResponseEntity.ok(genreService.getGenreById(id));
    }
    
    @GetMapping("/slug/{slug}")
    public ResponseEntity<GenreDto> getGenreBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(genreService.getGenreBySlug(slug));
    }
    
    @GetMapping("/{id}/tracks")
    public ResponseEntity<PageResponse<TrackDto>> getGenreTracks(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(trackService.getTracksByGenre(id, page, size));
    }
}
