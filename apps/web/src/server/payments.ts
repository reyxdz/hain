import "server-only";

export const acceptsOnlinePayment = process.env.PAYMENT_PROVIDER === "simulated";

/** Where the guest goes to pay. */
export const paymentPath = (orderPath: string) => `${orderPath}/test-payment`;
