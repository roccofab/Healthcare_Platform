import { hashPassword } from "../utils/bcryptUtils";

/**
 * Encrypt the password to register the first time the user in the system with the role ADMIN.
 * Then insert manually the user in the database with the role ADMIN and the encrypted password.
 */

(async () => {
    const password = "StrongSecret123";
    const hash = await hashPassword(password);
    console.log(hash);
})();