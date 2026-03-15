package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.AlbumDto;
import com.pm.catalogservice.dto.AlbumShortDto;
import com.pm.catalogservice.dto.ArtistDto;
import com.pm.catalogservice.dto.ArtistShortDto;
import com.pm.catalogservice.entity.Album;
import com.pm.catalogservice.entity.Artist;
import com.pm.catalogservice.mapper.AlbumMapper;
import com.pm.catalogservice.mapper.ArtistMapper;
import com.pm.catalogservice.repository.AlbumRepository;
import com.pm.catalogservice.repository.ArtistRepository;
import com.pm.catalogservice.service.MinioService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Slf4j
public class AdminController {

    private final ArtistRepository artistRepository;
    private final AlbumRepository albumRepository;
    private final ArtistMapper artistMapper;
    private final AlbumMapper albumMapper;
    private final MinioService minioService;

    // Artists

    @GetMapping("/artists")
    public ResponseEntity<List<ArtistShortDto>> getAllArtists() {
        List<Artist> artists = artistRepository.findAll();
        return ResponseEntity.ok(artistMapper.toShortDtoList(artists));
    }

    @PostMapping("/artists")
    public ResponseEntity<ArtistDto> createArtist(
            @RequestParam("name") String name,
            @RequestParam(value = "bio", required = false) String bio,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        String imageUrl = null;
        if (image != null && !image.isEmpty()) {
            imageUrl = minioService.uploadCover(image);
        }

        Artist artist = Artist.builder()
                .name(name)
                .bio(bio)
                .imageUrl(imageUrl)
                .monthlyListeners(0L)
                .isVerified(false)
                .build();

        artist = artistRepository.save(artist);
        log.info("Created artist: id={}, name={}", artist.getId(), name);

        return ResponseEntity.status(HttpStatus.CREATED).body(artistMapper.toDto(artist));
    }

    @DeleteMapping("/artists/{id}")
    public ResponseEntity<Void> deleteArtist(@PathVariable Long id) {
        artistRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Albums

    @GetMapping("/albums")
    public ResponseEntity<List<AlbumShortDto>> getAllAlbums() {
        List<Album> albums = albumRepository.findAll();
        return ResponseEntity.ok(albumMapper.toShortDtoList(albums));
    }

    @PostMapping("/albums")
    public ResponseEntity<AlbumDto> createAlbum(
            @RequestParam("title") String title,
            @RequestParam("artistId") Long artistId,
            @RequestParam(value = "cover", required = false) MultipartFile cover,
            @RequestParam(value = "releaseDate", required = false) String releaseDate,
            @RequestParam(value = "albumType", defaultValue = "ALBUM") String albumType) {

        Artist artist = artistRepository.findById(artistId)
                .orElseThrow(() -> new RuntimeException("Artist not found: " + artistId));

        String coverUrl = null;
        if (cover != null && !cover.isEmpty()) {
            coverUrl = minioService.uploadCover(cover);
        }

        Album album = Album.builder()
                .title(title)
                .artist(artist)
                .coverUrl(coverUrl)
                .releaseDate(releaseDate != null ? LocalDate.parse(releaseDate) : LocalDate.now())
                .albumType(Album.AlbumType.valueOf(albumType))
                .build();

        album = albumRepository.save(album);
        log.info("Created album: id={}, title={}", album.getId(), title);

        return ResponseEntity.status(HttpStatus.CREATED).body(albumMapper.toDto(album));
    }

    @DeleteMapping("/albums/{id}")
    public ResponseEntity<Void> deleteAlbum(@PathVariable Long id) {
        albumRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
