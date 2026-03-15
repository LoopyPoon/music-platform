package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.dto.response.PageResponse;
import com.pm.catalogservice.mapper.ArtistMapper;
import com.pm.catalogservice.mapper.AlbumMapper;
import com.pm.catalogservice.mapper.TrackMapper;
import com.pm.catalogservice.repository.ArtistRepository;
import com.pm.catalogservice.repository.AlbumRepository;
import com.pm.catalogservice.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ArtistService {
    
    private final ArtistRepository artistRepository;
    private final AlbumRepository albumRepository;
    private final TrackRepository trackRepository;
    private final ArtistMapper artistMapper;
    private final AlbumMapper albumMapper;
    private final TrackMapper trackMapper;
    
    public ArtistDto getArtistById(Long id) {
        return artistRepository.findById(id)
                .map(artistMapper::toDto)
                .orElseThrow(() -> new RuntimeException("Artist not found: " + id));
    }
    
    public List<AlbumShortDto> getArtistAlbums(Long artistId) {
        return albumMapper.toShortDtoList(
            albumRepository.findByArtistIdOrderByReleaseDateDesc(artistId)
        );
    }
    
    public List<TrackDto> getArtistTopTracks(Long artistId) {
        return trackMapper.toDtoList(
            trackRepository.findByArtistIdOrderByPlayCountDesc(artistId)
        );
    }
    
    public List<ArtistShortDto> getPopularArtists() {
        return artistMapper.toShortDtoList(
            artistRepository.findTop10ByOrderByMonthlyListenersDesc()
        );
    }
    
    public PageResponse<ArtistShortDto> searchArtists(String query, int page, int size) {
        Page<com.pm.catalogservice.entity.Artist> pageResult = 
            artistRepository.search(query, PageRequest.of(page, size));
        
        return PageResponse.<ArtistShortDto>builder()
                .content(artistMapper.toShortDtoList(pageResult.getContent()))
                .page(page)
                .size(size)
                .totalElements(pageResult.getTotalElements())
                .totalPages(pageResult.getTotalPages())
                .first(pageResult.isFirst())
                .last(pageResult.isLast())
                .build();
    }
}
