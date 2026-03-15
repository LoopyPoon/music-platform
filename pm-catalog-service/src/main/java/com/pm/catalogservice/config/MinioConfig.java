package com.pm.catalogservice.config;

import io.minio.BucketExistsArgs;
import io.minio.MakeBucketArgs;
import io.minio.MinioClient;
import io.minio.SetBucketPolicyArgs;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@Slf4j
public class MinioConfig {

    @Value("${minio.endpoint}")
    private String endpoint;

    @Value("${minio.access-key}")
    private String accessKey;

    @Value("${minio.secret-key}")
    private String secretKey;

    @Value("${minio.bucket.tracks}")
    private String tracksBucket;

    @Value("${minio.bucket.covers}")
    private String coversBucket;

    @Bean
    public MinioClient minioClient() {
        MinioClient client = MinioClient.builder()
                .endpoint(endpoint)
                .credentials(accessKey, secretKey)
                .build();

        createBucketIfNotExists(client, tracksBucket);
        createBucketIfNotExists(client, coversBucket);

        setBucketPublicReadPolicy(client, coversBucket);

        log.info("MinIO initialized: endpoint={}, buckets=[{}, {}]", endpoint, tracksBucket, coversBucket);
        return client;
    }

    private void createBucketIfNotExists(MinioClient client, String bucket) {
        try {
            boolean exists = client.bucketExists(
                    BucketExistsArgs.builder().bucket(bucket).build());
            if (!exists) {
                client.makeBucket(
                        MakeBucketArgs.builder().bucket(bucket).build());
                log.info("Created MinIO bucket: {}", bucket);
            }
        } catch (Exception e) {
            log.error("Failed to create bucket {}: {}", bucket, e.getMessage());
            throw new RuntimeException("MinIO bucket creation failed", e);
        }
    }

    private void setBucketPublicReadPolicy(MinioClient client, String bucket) {
        try {
            String policy = """
                {
                    "Version": "2012-10-17",
                    "Statement": [
                        {
                            "Effect": "Allow",
                            "Principal": {"AWS": ["*"]},
                            "Action": ["s3:GetObject"],
                            "Resource": ["arn:aws:s3:::%s/*"]
                        }
                    ]
                }
                """.formatted(bucket);

            client.setBucketPolicy(
                    SetBucketPolicyArgs.builder()
                            .bucket(bucket)
                            .config(policy)
                            .build());
            log.info("Set public read policy for bucket: {}", bucket);
        } catch (Exception e) {
            log.warn("Failed to set bucket policy for {}: {}", bucket, e.getMessage());
        }
    }
}
