package com.mindtrack.service;

import com.mindtrack.model.Insight;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AffirmationServiceTest {

    private final AffirmationService service = new AffirmationService();

    @Test
    void anxiousMoodReturns478Breathing() {
        Insight insight = service.insightFor("Anxious");
        assertTrue(insight.copingExercise().contains("4-7-8"));
        assertTrue(insight.affirmation().toLowerCase().contains("anxiety"));
    }

    @Test
    void unknownMoodIsRejected() {
        assertThrows(ResponseStatusException.class, () -> service.insightFor("excited"));
    }
}
