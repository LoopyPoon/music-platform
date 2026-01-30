package com.pm.catalogservice.mapper;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.entity.*;
import org.mapstruct.*;
import java.util.List;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING, 
        uses = {TrackMapper.class})
public interface PlaylistMapper {
    
    @Mapping(target = "tracksCount", expression = "java(entity.getTracksCount())")
    @Mapping(target = "totalDurationMs", expression = "java(entity.getTotalDurationMs())")
    @Mapping(target = "tracks", source = "playlistTracks")
    PlaylistDto toDto(Playlist entity);
    
    @Mapping(target = "tracksCount", expression = "java(entity.getTracksCount())")
    PlaylistShortDto toShortDto(Playlist entity);
    
    List<PlaylistDto> toDtoList(List<Playlist> entities);
    
    List<PlaylistShortDto> toShortDtoList(List<Playlist> entities);
    
    @Mapping(target = "track", source = "track")
    PlaylistTrackDto toPlaylistTrackDto(PlaylistTrack entity);
    
    List<PlaylistTrackDto> toPlaylistTrackDtoList(List<PlaylistTrack> entities);
}
