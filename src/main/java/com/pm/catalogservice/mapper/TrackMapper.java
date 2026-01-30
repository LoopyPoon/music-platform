package com.pm.catalogservice.mapper;

import com.pm.catalogservice.dto.TrackDto;
import com.pm.catalogservice.entity.Track;
import org.mapstruct.*;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, 
        uses = {ArtistMapper.class})
public interface TrackMapper {
    
    @Mapping(target = "coverUrl", expression = "java(entity.getEffectiveCoverUrl())")
    @Mapping(target = "album", source = "album", qualifiedByName = "albumToShortDto")
    TrackDto toDto(Track entity);
    
    List<TrackDto> toDtoList(List<Track> entities);
    
    @Named("albumToShortDto")
    default com.pm.catalogservice.dto.AlbumShortDto albumToShortDto(com.pm.catalogservice.entity.Album album) {
        if (album == null) return null;
        return com.pm.catalogservice.dto.AlbumShortDto.builder()
                .id(album.getId())
                .title(album.getTitle())
                .coverUrl(album.getCoverUrl())
                .releaseDate(album.getReleaseDate())
                .albumType(album.getAlbumType() != null ? album.getAlbumType().name() : null)
                .build();
    }
}
