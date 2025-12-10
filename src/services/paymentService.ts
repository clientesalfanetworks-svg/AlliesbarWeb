import type { PaymentConfirmation, CreatePaymentDto } from "@/core/models/payment";
import api from "./config/apiConfig";

class PaymentsService {

    /**
     * Create Stripe checkout session
     */
    async createCheckoutSession(paymentDto: CreatePaymentDto): Promise<{ checkoutUrl: string }> {
        const response = await api.post<{ checkoutUrl: string }>(
            '/payments/checkout',
            paymentDto
        );
        return response.data;
    }

    /**
     * Confirm payment after Stripe checkout
     */
    async confirmPayment(sessionId: string): Promise<PaymentConfirmation> {
        const response = await api.get<PaymentConfirmation>(
            `/payments/confirm/${sessionId}`,
        );
        return response.data;
    }

    /**
     * Cancel subscription
     */
    async cancelSubscription(): Promise<{ success: boolean; message: string }> {
        const response = await api.delete(`/payments/subscription/cancel`);
        return response.data;
    }

    /**
     * Reactivate subscription
     */
    async reactivateSubscription(clientId: number, planType: 'monthly' | 'yearly' = 'monthly'): Promise<{ checkoutUrl: string }> {
        const response = await api.post(`/payments/subscription/reactivate/${clientId}`, {
            plan_type: planType
        });
        return response.data;
    }
}

export const paymentsService = new PaymentsService();