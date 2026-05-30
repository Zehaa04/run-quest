export const challengeTemplates = [
    {
        description: "Renne mehr als x km",
        targetField: "distance",
        targetValue: 10,
        unit: "km",
        operator: ">",
    },
    {
        description: "Renne länger als x Minuten",
        targetField: "moving_time",
        targetValue: 60,
        unit: "m",
        operator: ">",
    },
    {
        description: "Steige mehr als x Hm auf",
        targetField: "total_elevation_gain",
        targetValue: 100,
        unit: "m",
        operator: ">",
    },
    {
        description: "Erreiche eine Durchschnittsgeschwindigkeit von mindestens x km/h",
        targetField: "average_speed",
        targetValue: 15,
        unit: "km/h",
        operator: ">=",
    },
    {
        description: "Erreiche eine maximale Geschwindigkeit von mindestens x km/h",
        targetField: "max_speed",
        targetValue: 20,
        unit: "km/h",
        operator: ">=",
    },
    {
        description: "Laufe im Schnitt mit x Schritten pro Minute",
        targetField: "average_cadence",
        targetValue: 170,
        unit: "Schritte/Minute",
        operator: ">=",
    },
] as const;
