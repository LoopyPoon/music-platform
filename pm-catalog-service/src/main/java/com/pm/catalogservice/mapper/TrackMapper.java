package com.pm.catalogservice.mapper;

import com.pm.catalogservice.dto.ArtistShortDto;
import com.pm.catalogservice.dto.TrackDto;
import com.pm.catalogservice.entity.Track;
import org.mapstruct.*;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING,
        uses = {ArtistMapper.class})
public interface TrackMapper {

    @Mapping(target = "coverUrl", expression = "java(entity.getEffectiveCoverUrl())")
    @Mapping(target = "album", source = "album", qualifiedByName = "albumToShortDto")
    @Mapping(target = "featuredArtists", expression = "java(mapFeaturedArtists(entity))")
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

    default List<ArtistShortDto> mapFeaturedArtists(Track entity) {
        if (entity.getFeaturedArtists() == null || entity.getFeaturedArtists().isEmpty()) {
            return List.of();
        }
        return entity.getFeaturedArtists().stream()
                .map(a -> new ArtistShortDto(a.getId(), a.getName(), a.getImageUrl()))
                .toList();
    }
}