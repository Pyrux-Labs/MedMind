/** A required environment variable; when it's missing the error says which one. */
export function env(name: string): string {
    const value = process.env[name];
    if (!value) throw new Error(`Missing environment variable: ${name}`);
    return value;
}
