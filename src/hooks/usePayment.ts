import { useState } from "react";
import { paymentsService } from "@/services/paymentService";
import { useUserData } from "@/hooks/useUserData";
import type { CreatePaymentDto } from "@/core/models/payment";

interface FormData {
  name: string;
  email: string;
  country_code: string;
  whatsapp: string;
  address: string;
  city: string;
}

export const usePayment = () => {
  const { userData } = useUserData();
  const [loading, setLoading] = useState(false);
  const [isNewClient, setIsNewClient] = useState(false);
  const [planType, setPlanType] = useState<'monthly' | 'yearly'>('monthly');
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    country_code: "+1",
    whatsapp: "",
    address: "",
    city: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const paymentDto: CreatePaymentDto = {
        plan_type: planType,
      };

      if (isNewClient) {
        if (
          !formData.name ||
          !formData.email ||
          !formData.whatsapp ||
          !formData.city
        ) {
          setError("Please fill in all required fields");
          setLoading(false);
          return;
        }
        paymentDto.new_client = {
          name: formData.name,
          email: formData.email,
          country_code: formData.country_code,
          whatsapp: formData.whatsapp,
          address: formData.address,
          city: formData.city,
        };
      } else {
        if (!userData?.id) {
          setError("Client ID not found. Please login again.");
          setLoading(false);
          return;
        }
        paymentDto.client_id = userData.id;
      }

      const response = await paymentsService.createCheckoutSession(paymentDto);

      if (response.checkoutUrl) {
        window.location.href = response.checkoutUrl;
      } else {
        setError("Failed to create checkout session");
      }
    } catch (err: any) {
      console.error("Error creating payment:", err);
      setError(
        err.response?.data?.message || "Failed to process payment request"
      );
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    isNewClient,
    setIsNewClient,
    planType,
    setPlanType,
    error,
    formData,
    handleInputChange,
    handleSubmit,
  };
};