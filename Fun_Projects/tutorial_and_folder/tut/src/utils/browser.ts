import open from 'open';

// Open URL in default browser
export async function openInBrowser(url: string): Promise<void> {
    await open(url);
}
