package com.pm.catalogservice.service;

import com.pm.catalogservice.dto.*;
import com.pm.catalogservice.dto.request.*;
import com.pm.catalogservice.entity.*;
import com.pm.catalogservice.mapper.PlaylistMapper;
import com.pm.catalogservice.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PlaylistService {
    
    private final PlaylistRepository playlistRepository;
    private final TrackRepository trackRepository;
    private final PlaylistMapper playlistMapper;
    private final MinioService minioService;
    
    public PlaylistDto getPlaylistById(Long id, String userId) {
        Playlist playlist = playlistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Playlist not found: " + id));
        
        // Check access
        if (!playlist.getIsPublic() && !playlist.getOwnerId().equals(userId)) {
            throw new RuntimeException("Access denied to playlist: " + id);
        }
        
        return playlistMapper.toDto(playlist);
    }
    
    public List<PlaylistShortDto> getUserPlaylists(String userId) {
        return playlistMapper.toShortDtoList(
            playlistRepository.findByOwnerIdOrderByUpdatedAtDesc(userId)
        );
    }
    
    @Transactional
    public PlaylistDto createPlaylist(CreatePlaylistRequest request, String userId) {
        Playlist playlist = Playlist.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .ownerId(userId)
                .isPublic(request.getIsPublic() != null ? request.getIsPublic() : true)
                .build();
        
        playlist = playlistRepository.save(playlist);
        return playlistMapper.toDto(playlist);
    }
    
    @Transactional
    public PlaylistDto updatePlaylist(Long id, UpdatePlaylistRequest request, String userId) {
        Playlist playlist = playlistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Playlist not found: " + id));
        
        if (!playlist.getOwnerId().equals(userId)) {
            throw new RuntimeException("Access denied to playlist: " + id);
        }
        
        if (request.getTitle() != null) {
            playlist.setTitle(request.getTitle());
        }
        if (request.getDescription() != null) {
            playlist.setDescription(request.getDescription());
        }
        if (request.getIsPublic() != null) {
            playlist.setIsPublic(request.getIsPublic());
        }
        
        playlist = playlistRepository.save(playlist);
        return playlistMapper.toDto(playlist);
    }
    
    @Transactional
    public void deletePlaylist(Long id, String userId) {
        Playlist playlist = playlistRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Playlist not found: " + id));
        
        if (!playlist.getOwnerId().equals(userId)) {
            throw new RuntimeException("Access denied to playlist: " + id);
        }
        
        playlistRepository.delete(playlist);
    }
    
    @Transactional
    public PlaylistDto addTrackToPlaylist(Long playlistId, AddTrackToPlaylistRequest request, String userId) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found: " + playlistId));
        
        if (!playlist.getOwnerId().equals(userId)) {
            throw new RuntimeException("Access denied to playlist: " + playlistId);
        }
        
        Track track = trackRepository.findById(request.getTrackId())
                .orElseThrow(() -> new RuntimeException("Track not found: " + request.getTrackId()));
        
        // Check if track already in playlist
        boolean exists = playlist.getPlaylistTracks().stream()
                .anyMatch(pt -> pt.getTrack().getId().equals(track.getId()));
        
        if (exists) {
            throw new RuntimeException("Track already in playlist");
        }
        
        // Determine position
        int position = request.getPosition() != null 
            ? request.getPosition() 
            : playlist.getPlaylistTracks().size();
        
        PlaylistTrack playlistTrack = PlaylistTrack.builder()
                .playlist(playlist)
                .track(track)
                .position(position)
                .addedBy(userId)
                .build();
        
        playlist.getPlaylistTracks().add(playlistTrack);
        playlist = playlistRepository.save(playlist);
        
        return playlistMapper.toDto(playlist);
    }
    
    @Transactional
    public PlaylistDto removeTrackFromPlaylist(Long playlistId, Long trackId, String userId) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found: " + playlistId));
        
        if (!playlist.getOwnerId().equals(userId)) {
            throw new RuntimeException("Access denied to playlist: " + playlistId);
        }
        
        playlist.getPlaylistTracks().removeIf(pt -> pt.getTrack().getId().equals(trackId));
        
        // Recalculate positions
        int pos = 0;
        for (PlaylistTrack pt : playlist.getPlaylistTracks()) {
            pt.setPosition(pos++);
        }
        
        playlist = playlistRepository.save(playlist);
        return playlistMapper.toDto(playlist);
    }

    @Transactional
    public PlaylistDto uploadCover(Long playlistId, MultipartFile cover, String userId) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new RuntimeException("Playlist not found: " + playlistId));

        if (!playlist.getOwnerId().equals(userId)) {
            throw new RuntimeException("Access denied to playlist: " + playlistId);
        }

        // Удаляем старую обложку
        if (playlist.getCoverUrl() != null) {
            minioService.deleteCover(playlist.getCoverUrl());
        }

        // Загружаем новую
        String coverUrl = minioService.uploadCover(cover);
        playlist.setCoverUrl(coverUrl);
        playlist = playlistRepository.save(playlist);

        return playlistMapper.toDto(playlist);
    }
}
