export const DEFAULT_USER_SPECIALIZATION = "Employee Administrative";

/**
 *  Normalizes a user specialization string by trimming whitespace and returning a default value if the input is null or undefined.
 * @param specialization 
 * @returns 
 */
export const normalizeSpecialization = (specialization?: string | null) => {
    const normalized = specialization?.trim();
    return normalized || DEFAULT_USER_SPECIALIZATION;
};

export const isDoctorSpecialization = (specialization?: string | null) => {
    return /\bdoctor\b/i.test(specialization ?? "");
};
