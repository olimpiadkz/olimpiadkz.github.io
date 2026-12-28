// Дауыс уақыты (v) → видео уақыты: дауысқа қосылған үзілістер [v, секунд]. mix.py осы тізімді оқиды.
export const LEAD = 0.7;
export const PAUSES = [[4.45, 0.35], [7.8, 0.6], [11.1, 0.25], [14.3, 0.4], [17.26, 0.2], [19.85, 1.1], [30.5, 0.5], [37.3, 0.8], [44.65, 0.35], [49.9, 0.7], [54.0, 0.25], [58.6, 3.2], [60.5, 0.15]];
export const VOICE = 63.4;
export const END = LEAD + VOICE + PAUSES.reduce((a, p) => a + p[1], 0) + 3.2;
export const E = v => LEAD + v + PAUSES.reduce((a, p) => a + (v > p[0] ? p[1] : 0), 0);
