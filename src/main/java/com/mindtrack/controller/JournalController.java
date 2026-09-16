package com.mindtrack.controller;

import com.mindtrack.model.Insight;
import com.mindtrack.model.MoodEntry;
import com.mindtrack.model.MoodLogRequest;
import com.mindtrack.service.AffirmationService;
import com.mindtrack.store.InMemoryJournalStore;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/journal")
public class JournalController {

    private final AffirmationService affirmationService;
    private final InMemoryJournalStore store;

    public JournalController(AffirmationService affirmationService, InMemoryJournalStore store) {
        this.affirmationService = affirmationService;
        this.store = store;
    }

    @PostMapping("/log")
    @ResponseStatus(HttpStatus.CREATED)
    public MoodEntry log(@Valid @RequestBody MoodLogRequest request) {
        Insight insight = affirmationService.insightFor(request.getMoodType());
        String note = request.getNote() == null ? "" : request.getNote().trim();

        MoodEntry entry = new MoodEntry(
                request.getTimestamp(),
                request.getMoodType().trim().toLowerCase(),
                request.getEnergyLevel(),
                note,
                insight.affirmation(),
                insight.copingExercise()
        );
        return store.save(entry);
    }

    @GetMapping("/entries")
    public List<MoodEntry> entries() {
        return store.findAllNewestFirst();
    }

    @DeleteMapping("/entries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        store.deleteById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "No journal entry with id " + id)
        );
    }
}
