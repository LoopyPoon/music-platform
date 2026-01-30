package com.pm.catalogservice.repository;

import com.pm.catalogservice.entity.Playlist;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PlaylistRepository extends JpaRepository<Playlist, Long> {
    
    List<Playlist> findByOwnerIdOrderByUpdatedAtDesc(String ownerId);
    
    Page<Playlist> findByIsPublicTrueOrderByCreatedAtDesc(Pageable pageable);
    
    Page<Playlist> findByOwnerIdOrIsPublicTrue(String ownerId, Pageable pageable);
}
