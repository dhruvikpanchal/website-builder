import { useEffect, useState } from 'react';
import { appPlans } from '../data/assets';
import { purchaseCredits, verifyPayment } from '../services/user.service';
import { toast } from 'sonner';

type RazorpaySuccessResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>;
  theme?: { color: string };
};

type RazorpayWindow = Window & {
  Razorpay?: new (options: RazorpayCheckoutOptions) => {
    open: () => void;
  };
};

function Pricing() {
  const [plans] = useState(appPlans);
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);

  useEffect(() => {
    const scriptId = 'razorpay-checkout-script';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) return;

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const handlePurchase = async (planId: string) => {
    try {
      setLoadingPlanId(planId);
      const order = await purchaseCredits({ planId });
      const typedWindow = window as RazorpayWindow;

      if (!typedWindow.Razorpay) {
        toast.error('Razorpay SDK failed to load. Please refresh and try again.');
        return;
      }

      if (!order.keyId) {
        toast.error('Razorpay key is missing. Set RAZORPAY_KEY_ID in backend env.');
        return;
      }

      const razorpay = new typedWindow.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Infynno Website Builder',
        description: `${order.plan.name} - ${order.plan.credits} credits`,
        order_id: order.orderId,
        handler: async (response: RazorpaySuccessResponse) => {
          const verifyRes = await verifyPayment({
            transactionId: order.transactionId,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          toast.success(verifyRes.message || 'Payment successful');
        },
        theme: { color: '#6366f1' },
      });

      razorpay.open();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error.message || 'Payment failed');
    } finally {
      setLoadingPlanId(null);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto z-20 max-md:px-4 min-h-[80vh]">
      <div className="text-center mt-16">
        <h2 className="text-gray-100 text-3xl font-medium">Choose Your Plan</h2>
        <p className="text-gray-400 text-sm max-w-md mx-auto mt-2">
          Start for free and scale up as you grow . Find the perfect plan for your content
          creation needs .{' '}
        </p>
      </div>

      <div className="pt-14 py-4 px-4 ">
        <div className="grid grid-cols-1 md:grid-cols-3 flex-wrap gap-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="p-6 bg-black/20 ring ring-indigo-950 mx-auto w-full max-w-sm rounded-lg text-white shadow-lg hover:ring-indigo-500 transition-all duration-300"
            >
              <h3 className="text-xl font-bold">{plan.name}</h3>
              <div className="my-2">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-gray-300"> / {plan.credits} credits</span>
              </div>

              <p className="text-gray-300 mb-6">{plan.description}</p>

              <ul className="space-y-1.5 mb-6 text-sm">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center">
                    <svg
                      className="h-5 w-5 text-indigo-300 mr-2"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-gray-400">{feature}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handlePurchase(plan.id)}
                disabled={loadingPlanId !== null}
                className="w-full py-2 px-4 bg-indigo-500 hover:bg-indigo-600 active:scale-95 text-sm rounded-md transition-all"
              >
                {loadingPlanId === plan.id ? 'Opening...' : 'Buy Now'}
              </button>
            </div>
          ))}
        </div>
      </div>
      <p className="mx-auto text-center text-sm max-w-md mt-10 text-white/60 font-light">
        Project <span className="text-white"> Creation / Revision </span>
        <span className="text-white">5 credits</span> You can purchase more credits to
        create more projects
      </p>

      <div className="mt-10 p-4 rounded-lg border border-indigo-900/80 bg-black/20 text-sm text-gray-300">
        <p className="text-white font-medium mb-2">Razorpay test payments</p>
        <p className="mb-1">Test Card: 4111 1111 1111 1111</p>
        <p className="mb-3">Expiry: Any future date | CVV: Any 3 digits | OTP: 123456</p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handlePurchase('test-basic')}
            className="py-2 px-4 bg-indigo-500 hover:bg-indigo-600 active:scale-95 rounded-md transition-all"
            disabled={loadingPlanId === 'test-basic' || loadingPlanId === 'test-pro'}
          >
            {loadingPlanId === 'test-basic' ? 'Opening...' : 'Test Pay ₹1'}
          </button>
          <button
            onClick={() => handlePurchase('test-pro')}
            className="py-2 px-4 bg-violet-600 hover:bg-violet-700 active:scale-95 rounded-md transition-all"
            disabled={loadingPlanId === 'test-basic' || loadingPlanId === 'test-pro'}
          >
            {loadingPlanId === 'test-pro' ? 'Opening...' : 'Test Pay ₹2'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Pricing;
