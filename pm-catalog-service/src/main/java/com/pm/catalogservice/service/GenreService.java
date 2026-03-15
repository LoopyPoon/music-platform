package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.GenreDto;
import com.pm.catalogservice.mapper.GenreMapper;
import com.pm.catalogservice.repository.GenreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class GenreService {
    
    private final GenreRepository genreRepository;
    private final GenreMapper genreMapper;
    
    public List<GenreDto> getAllGenres() {
        return genreMapper.toDtoList(genreRepository.findAll());
    }
    
    public GenreDto getGenreById(Long id) {
        return genreRepository.findById(id)
                .map(genreMapper::toDto)
                .orElseThrow(() -> new RuntimeException("Genre not found: " + id));
    }
    
    public GenreDto getGenreBySlug(String slug) {
        return genreRepository.findBySlug(slug)
                .map(genreMapper::toDto)
                .orElseThrow(() -> new RuntimeException("Genre not found: " + slug));
    }
}
