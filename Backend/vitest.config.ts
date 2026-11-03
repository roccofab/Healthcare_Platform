import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        include: [
            "_tests_/logTest.ts",
            "_tests_/connTest.ts",
            "_tests_/appointmentTest.ts",
            "_tests_/billingTests.ts",
            "_tests_/patientTest.ts",
            "_tests_/userController.ts",
            "_tests_/doctorTest.ts",
            "_tests_/reportsController.ts",
        ],
        setupFiles: ["_tests_/testSetup.ts"],
        clearMocks: true,
    },
});
