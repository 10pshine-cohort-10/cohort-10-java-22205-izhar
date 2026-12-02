
package com.tenpearls.contactmanagement.config;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
@Profile("!test")
public class DatabaseIndexVerifier {

    private static final Map<String, String> REQUIRED_INDEXES = Map.of(
            "UX_users_normalized_email", "normalized_email",
            "UX_users_normalized_phone", "normalized_phone"
    );

    @Bean
    ApplicationRunner verifyRequiredUserIndexes(JdbcTemplate jdbcTemplate) {

        return args -> {

            String sql = """
                    SELECT
                        idx.name AS index_name,
                        col.name AS column_name,
                        idx.filter_definition
                    FROM sys.indexes idx
                    INNER JOIN sys.index_columns idx_col
                        ON idx.object_id = idx_col.object_id
                        AND idx.index_id = idx_col.index_id
                    INNER JOIN sys.columns col
                        ON idx_col.object_id = col.object_id
                        AND idx_col.column_id = col.column_id
                    WHERE idx.object_id = OBJECT_ID('dbo.users')
                      AND idx.is_unique = 1
                      AND idx_col.key_ordinal = 1
                      AND idx_col.is_included_column = 0
                      AND idx.name IN (
                          'UX_users_normalized_email',
                          'UX_users_normalized_phone'
                      )
                    """;

            Map<String, VerifiedIndex> existingIndexes =
                    jdbcTemplate.query(
                            sql,
                            (rs, rowNum) -> mapIndex(rs)
                    ).stream().collect(Collectors.toMap(
                            VerifiedIndex::name,
                            index -> index,
                            (first, second) -> first
                    ));

            Set<String> invalidIndexes = REQUIRED_INDEXES.entrySet()
                    .stream()
                    .filter(entry -> {
                        VerifiedIndex actual =
                                existingIndexes.get(entry.getKey());

                        return actual == null
                                || !entry.getValue().equals(actual.columnName())
                                || !hasExpectedFilter(
                                        entry.getKey(),
                                        actual.filterDefinition()
                                );
                    })
                    .map(Map.Entry::getKey)
                    .collect(Collectors.toSet());

            if (!invalidIndexes.isEmpty()) {
                throw new IllegalStateException(
                        "Required unique database indexes are missing "
                                + "or incorrectly configured: "
                                + invalidIndexes
                                + ". Run user-unique-indexes.sql and verify "
                                + "the database index definitions."
                );
            }
        };
    }

    private VerifiedIndex mapIndex(ResultSet rs) throws SQLException {
        return new VerifiedIndex(
                rs.getString("index_name"),
                rs.getString("column_name"),
                rs.getString("filter_definition")
        );
    }

    private boolean hasExpectedFilter(
            String indexName,
            String filterDefinition) {

        if (filterDefinition == null) {
            return false;
        }

        String normalizedFilter = filterDefinition
                .toLowerCase()
                .replaceAll("[^a-z]", "");

        if ("UX_users_normalized_email".equals(indexName)) {
            return "emailisnotnull".equals(normalizedFilter);
        }

        if ("UX_users_normalized_phone".equals(indexName)) {
            return "phoneisnotnull".equals(normalizedFilter);
        }

        return false;
    }

    private record VerifiedIndex(
            String name,
            String columnName,
            String filterDefinition) {
    }
}
