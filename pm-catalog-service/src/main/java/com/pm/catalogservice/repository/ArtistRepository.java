package com.pm.catalogservice.repository;

import com.pm.catalogservice.entity.Artist;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface ArtistRepository extends JpaRepository<Artist, Long> {
    
    @Query("SELECT a FROM Artist a WHERE LOWER(a.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    Page<Artist> search(String query, Pageable pageable);
    
    List<Artist> findTop10ByOrderByMonthlyListenersDesc();
}
