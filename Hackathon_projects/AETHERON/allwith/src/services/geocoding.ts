/**
 * Simple Geocoding Service using OpenStreetMap (Nominatim)
 * No API key required for low volume usage
 */

export interface LocationResult {
    display_name: string;
    lat: string;
    lon: string;
}

export const searchLocation = async (query: string): Promise<LocationResult[]> => {
    if (query.length < 3) return [];

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`,
            {
                headers: {
                    'User-Agent': 'AllWithMeApp/1.0'
                }
            }
        );
        return await response.json();
    } catch (e) {
        console.error('Geocoding search failed', e);
        return [];
    }
};
