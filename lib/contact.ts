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
    message: 5000,
};

/** What's wrong with a file (key of `contact.form.file`), or null. */
export function fileProblem(file: File): "tooBig" | "badType" | null {
    if (file.size > MAX_FILE) return "tooBig";
    const type = file.name.split(".").pop()?.toLowerCase() ?? "";
    return FILE_TYPES.includes(type) ? null : "badType";
}
