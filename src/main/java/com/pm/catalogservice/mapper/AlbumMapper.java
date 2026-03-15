package com.pm.catalogservice.mapper;

import com.pm.catalogservice.dto.AlbumDto;
import com.pm.catalogservice.dto.AlbumShortDto;
import com.pm.catalogservice.dto.ArtistShortDto;
import com.pm.catalogservice.entity.Album;
import com.pm.catalogservice.entity.Track;
import org.mapstruct.*;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING,
        uses = {ArtistMapper.class, TrackMapper.class})
public interface AlbumMapper {

    @Mapping(target = "tracksCount", expression = "java(entity.getTracks() != null ? entity.getTracks().size() : 0)")
    @Mapping(target = "totalDurationMs", expression = "java(calculateTotalDuration(entity))")
    @Mapping(target = "coverUrl", expression = "java(getEffectiveCover(entity))")
    AlbumDto toDto(Album entity);

    @Mapping(target = "artist", expression = "java(mapArtist(entity))")
    @Mapping(target = "coverUrl", expression = "java(getEffectiveCover(entity))")
    @Mapping(target = "albumType", expression = "java(entity.getAlbumType() != null ? entity.getAlbumType().name() : null)")
    AlbumShortDto toShortDto(Album entity);

    List<AlbumDto> toDtoList(List<Album> entities);

    List<AlbumShortDto> toShortDtoList(List<Album> entities);

    default ArtistShortDto mapArtist(Album album) {
        if (album.getArtist() == null) return null;
        return new ArtistShortDto(
                album.getArtist().getId(),
                album.getArtist().getName(),
                album.getArtist().getImageUrl()
        );
    }

    default String getEffectiveCover(Album album) {
        if (album.getCoverUrl() != null) return album.getCoverUrl();
        if (album.getTracks() != null) {
            for (Track track : album.getTracks()) {
                if (track.getCoverUrl() != null) return track.getCoverUrl();
            }
        }
        return null;
    }

    default Integer calculateTotalDuration(Album album) {
        if (album.getTracks() == null) return 0;
        return album.getTracks().stream()
                .mapToInt(t -> t.getDurationMs() != null ? t.getDurationMs() : 0)
                .sum();
    }
}