package com.weekend;

import java.util.Map;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {
    "spring.datasource.url=jdbc:h2:mem:weekend_integration;DB_CLOSE_DELAY=-1",
    "spring.datasource.username=sa",
    "spring.datasource.password="
})
class BookingApiTest {
    @Autowired TestRestTemplate http;
    @Autowired JdbcTemplate db;

    @BeforeEach
    void clearTestBookings() {
        db.update("DELETE FROM bookings");
    }

    @Test
    void servesSeededEvents() {
        var response = http.getForEntity("/api/events", EventController.Experience[].class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).hasSize(6).anySatisfy(event -> {
            assertThat(event.title()).isEqualTo("Pottery & Coffee");
            assertThat(event.price()).isEqualByComparingTo("25.00");
        });
    }

    @Test
    void createsAndPersistsBookingUsingServerPrice() {
        var requested = Map.of("eventId", 1, "name", "  Test Guest  ",
                "email", "guest@example.com", "guests", 2, "total", 0.01);
        var response = http.postForEntity("/api/bookings", requested, EventController.Booking.class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        var booking = response.getBody();
        assertThat(booking).isNotNull();
        assertThat(booking.name()).isEqualTo("Test Guest");
        assertThat(booking.guests()).isEqualTo(2);
        assertThat(booking.total()).isEqualByComparingTo("50.00");
        assertThat(bookings()).singleElement().satisfies(row -> assertThat(row.id()).isEqualTo(booking.id()));
    }

    @Test
    void cancelsBookingAndThenReturnsNotFound() {
        var created = http.postForEntity("/api/bookings",
                request(1, "Test Guest", "guest@example.com", 1), EventController.Booking.class);
        assertThat(created.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        var booking = created.getBody();
        assertThat(booking).isNotNull();
        assertThat(cancel(booking.id())).isEqualTo(HttpStatus.NO_CONTENT);
        assertThat(bookings()).isEmpty();
        assertThat(cancel(booking.id())).isEqualTo(HttpStatus.NOT_FOUND);
    }

    @Test
    void rejectsUnknownEvent() {
        assertRejected(request(99_999, "Test Guest", "guest@example.com", 1), HttpStatus.NOT_FOUND);
    }

    @Test
    void rejectsBlankName() {
        assertRejected(request(1, "   ", "guest@example.com", 1), HttpStatus.BAD_REQUEST);
    }

    @Test
    void rejectsInvalidEmail() {
        assertRejected(request(1, "Test Guest", "not-an-email", 1), HttpStatus.BAD_REQUEST);
    }

    @ParameterizedTest
    @ValueSource(ints = {0, 7})
    void rejectsInvalidGuestCount(int guests) {
        assertRejected(request(1, "Test Guest", "guest@example.com", guests), HttpStatus.BAD_REQUEST);
    }

    private EventController.Booking[] bookings() {
        var response = http.getForEntity("/api/bookings", EventController.Booking[].class);
        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        return response.getBody();
    }

    private HttpStatus cancel(long id) {
        return HttpStatus.valueOf(http.exchange("/api/bookings/{id}", HttpMethod.DELETE,
                HttpEntity.EMPTY, Void.class, id).getStatusCode().value());
    }

    private Map<String, Object> request(long eventId, String name, String email, int guests) {
        return Map.of("eventId", eventId, "name", name, "email", email, "guests", guests);
    }

    private void assertRejected(Map<String, Object> request, HttpStatus status) {
        assertThat(http.postForEntity("/api/bookings", request, String.class).getStatusCode()).isEqualTo(status);
        assertThat(bookings()).isEmpty();
    }
}
