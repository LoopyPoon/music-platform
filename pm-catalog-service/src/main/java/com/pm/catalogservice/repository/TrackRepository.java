package com.pm.catalogservice.repository;

import com.pm.catalogservice.entity.Track;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface TrackRepository extends JpaRepository<Track, Long> {
    
    List<Track> findByAlbumIdOrderByTrackNumber(Long albumId);
    
    List<Track> findByArtistIdOrderByPlayCountDesc(Long artistId);
    
    @Query("SELECT t FROM Track t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Track> search(String query, Pageable pageable);
    
    List<Track> findTop50ByOrderByPlayCountDesc();
    
    @Query("SELECT t FROM Track t JOIN t.genres g WHERE g.id = :genreId ORDER BY t.playCount DESC")
    Page<Track> findByGenreId(Long genreId, Pageable pageable);
    
    @Modifying
    @Query("UPDATE Track t SET t.playCount = t.playCount + 1 WHERE t.id = :trackId")
    void incrementPlayCount(Long trackId);
}
