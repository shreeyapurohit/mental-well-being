package com.mindtrack.store;

import com.mindtrack.model.MoodEntry;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Thread-safe in-memory journal. Entries reset when the server restarts.
 */
@Component
public class InMemoryJournalStore {

    private final ConcurrentHashMap<String, MoodEntry> entries = new ConcurrentHashMap<>();

    public MoodEntry save(MoodEntry entry) {
        entries.put(entry.getId(), entry);
        return entry;
    }

    public List<MoodEntry> findAllNewestFirst() {
        List<MoodEntry> copy = new ArrayList<>(entries.values());
        copy.sort(Comparator.comparing(MoodEntry::getTimestamp, Comparator.nullsLast(String::compareTo)).reversed());
        return copy;
    }

    public Optional<MoodEntry> deleteById(String id) {
        return Optional.ofNullable(entries.remove(id));
    }
}
