package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.response.HomePageResponse;
import com.pm.catalogservice.mapper.*;
import com.pm.catalogservice.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class HomeService {
    
    private final PlaylistRepository playlistRepository;
    private final AlbumRepository albumRepository;
    private final TrackRepository trackRepository;
    private final ArtistRepository artistRepository;
    private final GenreRepository genreRepository;
    private final PlaylistMapper playlistMapper;
    private final AlbumMapper albumMapper;
    private final TrackMapper trackMapper;
    private final ArtistMapper artistMapper;
    private final GenreMapper genreMapper;
    
    public HomePageResponse getHomePage(String userId) {
        return HomePageResponse.builder()
                .recentPlaylists(playlistMapper.toShortDtoList(
                    playlistRepository.findByOwnerIdOrderByUpdatedAtDesc(userId)))
                .newReleases(albumMapper.toShortDtoList(
                    albumRepository.findTop10ByOrderByCreatedAtDesc()))
                .topTracks(trackMapper.toDtoList(
                    trackRepository.findTop50ByOrderByPlayCountDesc().subList(0, 
                        Math.min(10, trackRepository.findTop50ByOrderByPlayCountDesc().size()))))
                .popularArtists(artistMapper.toShortDtoList(
                    artistRepository.findTop10ByOrderByMonthlyListenersDesc()))
                .genres(genreMapper.toDtoList(
                    genreRepository.findAll()))
                .build();
    }
}
