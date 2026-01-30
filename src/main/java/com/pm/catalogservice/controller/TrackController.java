package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.service.TrackService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tracks")
@RequiredArgsConstructor
public class TrackController {
    
    private final TrackService trackService;
    
    @GetMapping("/{id}")
    public ResponseEntity<TrackDto> getTrackById(@PathVariable Long id) {
        return ResponseEntity.ok(trackService.getTrackById(id));
    }
    
    @GetMapping("/top")
    public ResponseEntity<List<TrackDto>> getTopTracks() {
        return ResponseEntity.ok(trackService.getTopTracks());
    }
    
    @PostMapping("/{id}/play")
    public ResponseEntity<Void> recordPlay(@PathVariable Long id) {
        trackService.incrementPlayCount(id);
        return ResponseEntity.ok().build();
    }
}
