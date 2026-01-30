package com.pm.catalogservice.mapper;

import com.pm.catalogservice.dto.GenreDto;
import com.pm.catalogservice.entity.Genre;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface GenreMapper {
    
    GenreDto toDto(Genre entity);
    
    List<GenreDto> toDtoList(List<Genre> entities);
    
    Genre toEntity(GenreDto dto);
}
