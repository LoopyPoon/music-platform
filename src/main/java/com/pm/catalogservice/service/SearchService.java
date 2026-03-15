package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.response.SearchResponse;
import com.pm.catalogservice.mapper.*;
import com.pm.catalogservice.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SearchService {
    
    private final TrackRepository trackRepository;
    private final AlbumRepository albumRepository;
    private final ArtistRepository artistRepository;
    private final PlaylistRepository playlistRepository;
    private final TrackMapper trackMapper;
    private final AlbumMapper albumMapper;
    private final ArtistMapper artistMapper;
    private final PlaylistMapper playlistMapper;
    
    public SearchResponse search(String query, int limit) {
        var pageable = PageRequest.of(0, limit);
        
        return SearchResponse.builder()
                .tracks(trackMapper.toDtoList(
                    trackRepository.search(query, pageable).getContent()))
                .albums(albumMapper.toShortDtoList(
                    albumRepository.search(query, pageable).getContent()))
                .artists(artistMapper.toShortDtoList(
                    artistRepository.search(query, pageable).getContent()))
                .playlists(playlistMapper.toShortDtoList(
                    playlistRepository.findByIsPublicTrueOrderByCreatedAtDesc(pageable).getContent()))
                .build();
    }
}
