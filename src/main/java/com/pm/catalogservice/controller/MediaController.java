package com.pm.catalogservice.controller;

import com.pm.catalogservice.dto.TrackDto;
import com.pm.catalogservice.entity.Album;
import com.pm.catalogservice.entity.Artist;
import com.pm.catalogservice.entity.Track;
import com.pm.catalogservice.mapper.TrackMapper;
import com.pm.catalogservice.repository.AlbumRepository;
import com.pm.catalogservice.repository.ArtistRepository;
import com.pm.catalogservice.repository.TrackRepository;
import com.pm.catalogservice.service.MinioService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/media")
@RequiredArgsConstructor
@Slf4j
public class MediaController {

    private final MinioService minioService;
    private final TrackRepository trackRepository;
    private final AlbumRepository albumRepository;
    private final ArtistRepository artistRepository;
    private final TrackMapper trackMapper;

    @PostMapping("/upload")
    public ResponseEntity<TrackDto> uploadTrack(
            @RequestParam("audio") MultipartFile audio,
            @RequestParam(value = "cover", required = false) MultipartFile cover,
            @RequestParam("title") String title,
            @RequestParam("artistId") Long artistId,
            @RequestParam(value = "featuredArtistIds", required = false) List<Long> featuredArtistIds,
            @RequestParam(value = "albumId", required = false) Long albumId,
            @RequestParam(value = "trackNumber", required = false) Integer trackNumber,
            @RequestParam(value = "durationMs", required = false) Integer durationMs,
            @RequestParam(value = "isExplicit", defaultValue = "false") Boolean isExplicit) {

        if (audio.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }

        String contentType = audio.getContentType();
        if (contentType == null || !contentType.startsWith("audio/")) {
            return ResponseEntity.badRequest().body(null);
        }

        Artist artist = artistRepository.findById(artistId)
                .orElseThrow(() -> new RuntimeException("Artist not found: " + artistId));

        Album album = null;
        if (albumId != null) {
            album = albumRepository.findById(albumId)
                    .orElseThrow(() -> new RuntimeException("Album not found: " + albumId));
        }

        String audioObjectName = minioService.uploadTrack(audio);

        String coverUrl = null;
        if (cover != null && !cover.isEmpty()) {
            coverUrl = minioService.uploadCover(cover);
        }

        Track track = Track.builder()
                .title(title)
                .artist(artist)
                .album(album)
                .trackNumber(trackNumber)
                .durationMs(durationMs != null ? durationMs : 0)
                .audioUrl(audioObjectName)
                .coverUrl(coverUrl)
                .isExplicit(isExplicit)
                .build();

        if (featuredArtistIds != null && !featuredArtistIds.isEmpty()) {
            Set<Artist> featured = new HashSet<>(artistRepository.findAllById(featuredArtistIds));
            track.setFeaturedArtists(featured);
        }

        track = trackRepository.save(track);
        log.info("Track uploaded: id={}, title={}, audio={}, featured={}",
                track.getId(), title, audioObjectName,
                featuredArtistIds != null ? featuredArtistIds.size() : 0);

        return ResponseEntity.status(HttpStatus.CREATED).body(trackMapper.toDto(track));
    }

    @PostMapping("/albums/{albumId}/cover")
    public ResponseEntity<Map<String, String>> uploadAlbumCover(
            @PathVariable Long albumId,
            @RequestParam("cover") MultipartFile cover) {

        Album album = albumRepository.findById(albumId)
                .orElseThrow(() -> new RuntimeException("Album not found: " + albumId));

        if (album.getCoverUrl() != null) {
            minioService.deleteCover(album.getCoverUrl());
        }

        String coverUrl = minioService.uploadCover(cover);
        album.setCoverUrl(coverUrl);
        albumRepository.save(album);

        return ResponseEntity.ok(Map.of("coverUrl", coverUrl));
    }

    @PostMapping("/artists/{artistId}/image")
    public ResponseEntity<Map<String, String>> uploadArtistImage(
            @PathVariable Long artistId,
            @RequestParam("image") MultipartFile image) {

        Artist artist = artistRepository.findById(artistId)
                .orElseThrow(() -> new RuntimeException("Artist not found: " + artistId));

        if (artist.getImageUrl() != null) {
            minioService.deleteCover(artist.getImageUrl());
        }

        String imageUrl = minioService.uploadCover(image);
        artist.setImageUrl(imageUrl);
        artistRepository.save(artist);

        return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }

    @GetMapping("/stream/{trackId}")
    public void streamTrack(
            @PathVariable Long trackId,
            HttpServletRequest request,
            HttpServletResponse response) {

        Track track = trackRepository.findById(trackId)
                .orElseThrow(() -> new RuntimeException("Track not found: " + trackId));

        if (track.getAudioUrl() == null) {
            response.setStatus(HttpStatus.NOT_FOUND.value());
            return;
        }

        String objectName = track.getAudioUrl();

        try {
            long fileSize = minioService.getTrackSize(objectName);
            String contentType = minioService.getTrackContentType(objectName);

            String rangeHeader = request.getHeader(HttpHeaders.RANGE);

            if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
                String[] ranges = rangeHeader.substring(6).split("-");
                long start = Long.parseLong(ranges[0]);
                long end = ranges.length > 1 && !ranges[1].isEmpty()
                        ? Long.parseLong(ranges[1])
                        : fileSize - 1;

                long contentLength = end - start + 1;

                response.setStatus(HttpStatus.PARTIAL_CONTENT.value());
                response.setContentType(contentType);
                response.setHeader(HttpHeaders.CONTENT_LENGTH, String.valueOf(contentLength));
                response.setHeader(HttpHeaders.CONTENT_RANGE,
                        "bytes " + start + "-" + end + "/" + fileSize);
                response.setHeader(HttpHeaders.ACCEPT_RANGES, "bytes");

                try (InputStream is = minioService.getTrackStream(objectName, start, contentLength);
                     OutputStream os = response.getOutputStream()) {
                    is.transferTo(os);
                    os.flush();
                }
            } else {
                response.setStatus(HttpStatus.OK.value());
                response.setContentType(contentType);
                response.setHeader(HttpHeaders.CONTENT_LENGTH, String.valueOf(fileSize));
                response.setHeader(HttpHeaders.ACCEPT_RANGES, "bytes");

                try (InputStream is = minioService.getTrackStream(objectName);
                     OutputStream os = response.getOutputStream()) {
                    is.transferTo(os);
                    os.flush();
                }
            }
        } catch (Exception e) {
            log.error("Stream error for track {}: {}", trackId, e.getMessage());
            response.setStatus(HttpStatus.INTERNAL_SERVER_ERROR.value());
        }
    }
}
