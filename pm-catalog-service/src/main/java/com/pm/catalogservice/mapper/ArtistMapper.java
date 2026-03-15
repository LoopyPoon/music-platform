package com.pm.catalogservice.mapper;

import com.pm.catalogservice.dto.ArtistDto;
import com.pm.catalogservice.dto.ArtistShortDto;
import com.pm.catalogservice.entity.Artist;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, uses = {GenreMapper.class})
public interface ArtistMapper {
    
    ArtistDto toDto(Artist entity);
    
    ArtistShortDto toShortDto(Artist entity);
    
    List<ArtistDto> toDtoList(List<Artist> entities);
    
    List<ArtistShortDto> toShortDtoList(List<Artist> entities);
}
