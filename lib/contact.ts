/** Limits of the contact form, the same ones in the browser and on the server. */

/** Vercel takes up to 4.5 MB per request, all fields included. */
export const MAX_FILE = 4 * 1024 * 1024;

/** What somebody may want translated or reviewed. */
export const FILE_TYPES = [
    "pdf", "doc", "docx", "odt", "rtf", "txt", "md",
    "xls", "xlsx", "ods", "csv", "ppt", "pptx", "odp",
    "jpg", "jpeg", "png", "webp", "heic",
    "srt", "vtt", "mp3", "m4a", "wav", "mp4", "zip",
];

export const FIELD_MAX = {
    name: 120,
    phone: 40,
    email: 254,
    country: 80,
};

/** Far above any real enquiry. Past it the form says so: the text is never cut. */
export const MAX_MESSAGE = 10_000;

/** Browsers send each line break as two characters: on both sides it counts as one. */
export const cleanMessage = (text: string) =>
    text.replace(/\r\n?/g, "\n").trim();

/** With its ending: browsers alone would accept `ana@gmail`. */
export const EMAIL_PATTERN = "[^\\s@]+@[^\\s@]+\\.[^\\s@]+";

/** What's wrong with a file (key of `contact.form.file`), or null. */
export function fileProblem(
    file: File,
): "empty" | "tooBig" | "badType" | null {
    if (file.size === 0) return "empty";
    if (file.size > MAX_FILE) return "tooBig";
    const type = file.name.split(".").pop()?.toLowerCase() ?? "";
    return FILE_TYPES.includes(type) ? null : "badType";
}
