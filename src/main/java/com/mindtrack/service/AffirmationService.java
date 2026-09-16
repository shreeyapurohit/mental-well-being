package com.mindtrack.service;

import com.mindtrack.model.Insight;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/**
 * Maps a submitted mood to a personalized affirmation and an actionable coping exercise.
 */
@Service
public class AffirmationService {

    public Insight insightFor(String moodType) {
        if (moodType == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "moodType is required");
        }

        return switch (moodType.trim().toLowerCase()) {
            case "happy" -> new Insight(
                    "Your joy is not extra — it is evidence of care working. You are allowed to savor this without waiting for the other shoe to drop.",
                    "Gratitude prompt: name three small things that helped this feeling arrive, including one that involved your own effort. Write or whisper three specifics, circle one you can repeat tomorrow, and send a quiet thank-you — even if it is only to yourself."
            );
            case "calm" -> new Insight(
                    "Calm is a skill you practiced, not luck. You can return to this feeling by choosing one slower breath at a time.",
                    "Savoring pause: stay with the calm for 60 seconds. Unclench your jaw, drop your shoulders, breathe in for 4 and out for 6 three times, then notice one sound and one sensation that feel safe."
            );
            case "anxious" -> new Insight(
                    "Anxiety is a false alarm with a loud siren. You are safe enough in this moment to give your body a slower rhythm.",
                    "4-7-8 breathing: sit with both feet on the floor. Inhale through the nose for 4, hold for 7, exhale through pursed lips for 8. Repeat four rounds, then notice one thing that is actually okay right now."
            );
            case "sad" -> new Insight(
                    "Sadness is a signal that something matters. You do not have to fix the whole day — you only have to stay with yourself kindly.",
                    "5-4-3-2-1 grounding: name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 you taste. Place a hand on your chest and say: “This feeling can pass through.”"
            );
            case "stressed" -> new Insight(
                    "Stress means you care, not that you are failing. You can set one boundary, one breath, and one next step — not all of them at once.",
                    "4-7-8 breathing plus a load-shed: inhale 4, hold 7, exhale 8 for four rounds. Write the loudest to-do down, circle the smallest 10-minute slice, and either do that slice or rest if rest is the wiser slice."
            );
            default -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unknown moodType. Use happy, calm, anxious, sad, or stressed."
            );
        };
    }
}
