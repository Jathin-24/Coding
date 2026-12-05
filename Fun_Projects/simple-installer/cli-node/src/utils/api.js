import http from 'http';

const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Fetch tool details from the backend API
 * @param {string} toolId - The ID of the tool to fetch
 * @returns {Promise<object|null>} - Tool template or null if not found
 */
export function fetchToolFromApi(toolId) {
    return new Promise((resolve, reject) => {
        const url = `${API_BASE_URL}/tools/${toolId}`;

        http.get(url, (res) => {
            if (res.statusCode === 404) {
                resolve(null);
                return;
            }

            if (res.statusCode !== 200) {
                reject(new Error(`API request failed with status ${res.statusCode}`));
                return;
            }

            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const tool = JSON.parse(data);
                    // Transform API response to Registry schema format if needed
                    // API returns: { tool_id, name, ... versions: [...] }
                    // Registry expects: { name, ... versions: [...], binary: ... }
                    // The structure is slightly different (API has tool_id at root, registry keys by id)

                    if (tool) {
                        // Ensure versions are in the expected format (scripts map)
                        // The API saves them as provided in submission, which matches schema.
                        resolve(tool);
                    } else {
                        resolve(null);
                    }
                } catch (e) {
                    reject(new Error('Failed to parse API response'));
                }
            });
        }).on('error', (err) => {
            // Silently fail checking API if server is down, just return null
            resolve(null);
        });
    });
}
