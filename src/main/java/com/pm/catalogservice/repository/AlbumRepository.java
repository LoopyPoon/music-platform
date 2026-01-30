package com.pm.catalogservice.repository;

import com.pm.catalogservice.entity.Album;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface AlbumRepository extends JpaRepository<Album, Long> {
    
    List<Album> findByArtistIdOrderByReleaseDateDesc(Long artistId);
    
    @Query("SELECT a FROM Album a WHERE LOWER(a.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Album> search(String query, Pageable pageable);
    
    List<Album> findTop10ByOrderByCreatedAtDesc();
}
