package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.dto.response.PageResponse;
import com.pm.catalogservice.entity.Album;
import com.pm.catalogservice.mapper.AlbumMapper;
import com.pm.catalogservice.repository.AlbumRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AlbumService {
    
    private final AlbumRepository albumRepository;
    private final AlbumMapper albumMapper;
    
    public AlbumDto getAlbumById(Long id) {
        return albumRepository.findById(id)
                .map(albumMapper::toDto)
                .orElseThrow(() -> new RuntimeException("Album not found: " + id));
    }
    
    public List<AlbumShortDto> getNewReleases() {
        return albumMapper.toShortDtoList(
            albumRepository.findTop10ByOrderByCreatedAtDesc()
        );
    }
    
    public PageResponse<AlbumShortDto> searchAlbums(String query, int page, int size) {
        Page<Album> pageResult = albumRepository.search(query, PageRequest.of(page, size));
        
        return PageResponse.<AlbumShortDto>builder()
                .content(albumMapper.toShortDtoList(pageResult.getContent()))
                .page(page)
                .size(size)
                .totalElements(pageResult.getTotalElements())
                .totalPages(pageResult.getTotalPages())
                .first(pageResult.isFirst())
                .last(pageResult.isLast())
                .build();
    }
}
