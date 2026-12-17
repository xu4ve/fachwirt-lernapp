// Wird beim Build in app_template.html eingesetzt ("export " wird dabei entfernt); Tests importieren die Datei direkt.
export const sq = Math.sqrt, PI = Math.PI;
export const rad = a => a * PI / 180, deg = r => r * 180 / PI;
