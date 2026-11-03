import type { Request, Response } from "express";

export const mockResponse = () => {
    const response = {
        statusCode: 200,
        body: undefined as unknown,
        status(code: number) {
            this.statusCode = code;
            return this;
        },
        json(body: unknown) {
            this.body = body;
            return this;
        },
    };

    return response as Response & typeof response;
};

export const mockRequest = (values: Record<string, unknown> = {}) => ({
    body: {},
    params: {},
    query: {},
    headers: {},
    ...values,
} as unknown as Request);
