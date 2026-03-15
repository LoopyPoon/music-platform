package com.pm.catalogservice.service;

import io.minio.*;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class MinioService {

    private final MinioClient minioClient;

    @Value("${minio.endpoint}")
    private String endpoint;

    @Value("${minio.bucket.tracks}")
    private String tracksBucket;

    @Value("${minio.bucket.covers}")
    private String coversBucket;

    /**
     * Загрузка аудиофайла
     * @return objectName (ключ в MinIO)
     */
    public String uploadTrack(MultipartFile file) {
        String extension = getExtension(file.getOriginalFilename());
        String objectName = "tracks/" + UUID.randomUUID() + extension;
        upload(tracksBucket, objectName, file);
        return objectName;
    }

    /**
     * Загрузка обложки
     * @return полный публичный URL
     */
    /**
     * Загрузка обложки
     * @return относительный URL через nginx-прокси
     */
    public String uploadCover(MultipartFile file) {
        String extension = getExtension(file.getOriginalFilename());
        String objectName = "covers/" + UUID.randomUUID() + extension;
        upload(coversBucket, objectName, file);
        // Возвращаем относительный URL — nginx проксирует на MinIO
        return "/minio/" + coversBucket + "/" + objectName;
    }

    /**
     * Получение потока аудиофайла для стриминга
     */
    public InputStream getTrackStream(String objectName) {
        try {
            return minioClient.getObject(
                    GetObjectArgs.builder()
                            .bucket(tracksBucket)
                            .object(objectName)
                            .build());
        } catch (Exception e) {
            log.error("Failed to get track stream: {}", objectName, e);
            throw new RuntimeException("Failed to stream track", e);
        }
    }

    /**
     * Получение потока с Range (для seek)
     */
    public InputStream getTrackStream(String objectName, long offset, long length) {
        try {
            var builder = GetObjectArgs.builder()
                    .bucket(tracksBucket)
                    .object(objectName)
                    .offset(offset);

            if (length > 0) {
                builder.length(length);
            }

            return minioClient.getObject(builder.build());
        } catch (Exception e) {
            log.error("Failed to get track stream with range: {}", objectName, e);
            throw new RuntimeException("Failed to stream track", e);
        }
    }

    /**
     * Получение размера файла
     */
    public long getTrackSize(String objectName) {
        try {
            StatObjectResponse stat = minioClient.statObject(
                    StatObjectArgs.builder()
                            .bucket(tracksBucket)
                            .object(objectName)
                            .build());
            return stat.size();
        } catch (Exception e) {
            log.error("Failed to get track size: {}", objectName, e);
            throw new RuntimeException("Failed to get track info", e);
        }
    }

    /**
     * Получение content type файла
     */
    public String getTrackContentType(String objectName) {
        try {
            StatObjectResponse stat = minioClient.statObject(
                    StatObjectArgs.builder()
                            .bucket(tracksBucket)
                            .object(objectName)
                            .build());
            return stat.contentType();
        } catch (Exception e) {
            return "audio/mpeg";
        }
    }

    /**
     * Удаление файла
     */
    public void deleteTrack(String objectName) {
        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(tracksBucket)
                            .object(objectName)
                            .build());
            log.info("Deleted track: {}", objectName);
        } catch (Exception e) {
            log.error("Failed to delete track: {}", objectName, e);
        }
    }

    public void deleteCover(String coverUrl) {
        if (coverUrl == null || !coverUrl.contains(coversBucket)) return;
        try {
            // Извлекаем objectName из URL
            String objectName = coverUrl.substring(
                    coverUrl.indexOf(coversBucket + "/") + coversBucket.length() + 1);
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(coversBucket)
                            .object(objectName)
                            .build());
            log.info("Deleted cover: {}", objectName);
        } catch (Exception e) {
            log.error("Failed to delete cover: {}", coverUrl, e);
        }
    }

    // ===== Private =====

    private void upload(String bucket, String objectName, MultipartFile file) {
        try {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(bucket)
                            .object(objectName)
                            .stream(file.getInputStream(), file.getSize(), -1)
                            .contentType(file.getContentType())
                            .build());
            log.info("Uploaded to {}/{}: {} ({} bytes)",
                    bucket, objectName, file.getOriginalFilename(), file.getSize());
        } catch (Exception e) {
            log.error("Upload failed: {}", e.getMessage(), e);
            throw new RuntimeException("File upload failed", e);
        }
    }

    private String getExtension(String filename) {
        if (filename == null) return "";
        int lastDot = filename.lastIndexOf('.');
        return lastDot >= 0 ? filename.substring(lastDot) : "";
    }
}
