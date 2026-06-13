export const challengeTemplates = [
    {
        description: "Run at least xxx kilometers",
        targetField: "distance",
        minValue: 3000, // 3km
        maxValue: 42000, // 42km
        category: "endurance",
        randomize: false,
    },
    {
        description: "Run for at least xxx minutes",
        targetField: "moving_time",
        minValue: 900, // 15min
        maxValue: 10800, // 3h
        category: "endurance",
        randomize: false,
    },
    {
        description: "Climb at least xxx meters in elevation",
        targetField: "total_elevation_gain",
        minValue: 5,
        maxValue: 600,
        category: "strength",
        randomize: false,
    },
    {
        description: "Run in a group of at least xxx athletes (including you)",
        targetField: "athlete_count",
        category: "social",
        randomize: true,
    },
    {
        description: "Start your run before xxx o'clock",
        targetField: "start_date_local",
        category: "discipline",
        randomize: true,
    },
    {
        description: "Reach an average speed of at least xxx kilometers per hour",
        targetField: "average_speed",
        minValue: 1.4, // 5.04kmh
        maxValue: 4.2, // 15.12kmh
        category: "speed",
        randomize: false,
    },
    {
        description: "Hit a top speed of at least xxx kilometers per hour",
        targetField: "max_speed",
        minValue: 4.3, // 15.48 kmh
        maxValue: 9, // 32.4 kmh
        category: "speed",
        randomize: false,
    },
    {
        description: "Maintain an average cadence of at least xxx steps per minute",
        targetField: "average_cadence",
        minValue: 70,
        maxValue: 85,
        category: "technique",
        randomize: false,
    },
    {
        description: "Maintain an average heart rate of xxx beats per minute at most",
        targetField: "average_heartrate",
        minValue: 120,
        maxValue: 165,
        category: "endurance",
        randomize: false,
    },
    {
        description: "Do not exceed a heart rate of xxx beats per minute at any point",
        targetField: "max_heartrate",
        minValue: 170,
        maxValue: 195,
        category: "endurance",
        randomize: false
    },
] as const;
