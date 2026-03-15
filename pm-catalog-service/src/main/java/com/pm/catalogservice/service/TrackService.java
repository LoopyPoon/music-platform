package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.dto.response.PageResponse;
import com.pm.catalogservice.entity.Track;
import com.pm.catalogservice.mapper.TrackMapper;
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
public class TrackService {
    
    private final TrackRepository trackRepository;
    private final TrackMapper trackMapper;
    
    public TrackDto getTrackById(Long id) {
        return trackRepository.findById(id)
                .map(trackMapper::toDto)
                .orElseThrow(() -> new RuntimeException("Track not found: " + id));
    }
    
    public List<TrackDto> getTopTracks() {
        return trackMapper.toDtoList(
            trackRepository.findTop50ByOrderByPlayCountDesc()
        );
    }
    
    public PageResponse<TrackDto> getTracksByGenre(Long genreId, int page, int size) {
        Page<Track> pageResult = trackRepository.findByGenreId(genreId, PageRequest.of(page, size));
        
        return PageResponse.<TrackDto>builder()
                .content(trackMapper.toDtoList(pageResult.getContent()))
                .page(page)
                .size(size)
                .totalElements(pageResult.getTotalElements())
                .totalPages(pageResult.getTotalPages())
                .first(pageResult.isFirst())
                .last(pageResult.isLast())
                .build();
    }
    
    public PageResponse<TrackDto> searchTracks(String query, int page, int size) {
        Page<Track> pageResult = trackRepository.search(query, PageRequest.of(page, size));
        
        return PageResponse.<TrackDto>builder()
                .content(trackMapper.toDtoList(pageResult.getContent()))
                .page(page)
                .size(size)
                .totalElements(pageResult.getTotalElements())
                .totalPages(pageResult.getTotalPages())
                .first(pageResult.isFirst())
                .last(pageResult.isLast())
                .build();
    }
    
    @Transactional
    public void incrementPlayCount(Long trackId) {
        trackRepository.incrementPlayCount(trackId);
    }
}
