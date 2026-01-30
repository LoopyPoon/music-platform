package com.pm.catalogservice.mapper;

import com.pm.catalogservice.dto.AlbumDto;
import com.pm.catalogservice.dto.AlbumShortDto;
import com.pm.catalogservice.entity.Album;
import org.mapstruct.*;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, 
        uses = {ArtistMapper.class, TrackMapper.class})
public interface AlbumMapper {
    
    @Mapping(target = "tracksCount", expression = "java(entity.getTracks() != null ? entity.getTracks().size() : 0)")
    @Mapping(target = "totalDurationMs", expression = "java(calculateTotalDuration(entity))")
    AlbumDto toDto(Album entity);
    
    AlbumShortDto toShortDto(Album entity);
    
    List<AlbumDto> toDtoList(List<Album> entities);
    
    List<AlbumShortDto> toShortDtoList(List<Album> entities);
    
    default Integer calculateTotalDuration(Album album) {
        if (album.getTracks() == null) return 0;
        return album.getTracks().stream()
                .mapToInt(t -> t.getDurationMs() != null ? t.getDurationMs() : 0)
                .sum();
    }
}
