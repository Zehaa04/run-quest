export const CHALLENGE_TEMPLATE = [
    {
        athlete_dependend: false,
        activity_variable: 'athlete_count',
        base_value: 2,
        description: "Train with another strava athlete",
    },
    {
        athlete_dependend: true,
        activity_variable: 'distance',
        base_value: 10,
        description: "Run the following distance: ",
    },
] as const;