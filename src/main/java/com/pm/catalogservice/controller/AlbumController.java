package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.service.AlbumService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/albums")
@RequiredArgsConstructor
public class AlbumController {
    
    private final AlbumService albumService;
    
    @GetMapping("/{id}")
    public ResponseEntity<AlbumDto> getAlbumById(@PathVariable Long id) {
        return ResponseEntity.ok(albumService.getAlbumById(id));
    }
    
    @GetMapping("/new-releases")
    public ResponseEntity<List<AlbumShortDto>> getNewReleases() {
        return ResponseEntity.ok(albumService.getNewReleases());
    }
}
