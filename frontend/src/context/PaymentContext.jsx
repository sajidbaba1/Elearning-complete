import { createContext, useContext, useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { CreditCard, Wallet } from 'lucide-react';
import { useAuth } from './AuthContext';

const stripePromise = loadStripe('pk_test_51OJgfJSCVXX9a1QWmTgurIgzL5eb8Va32fZH23omIKJXwhTV3mOp0uGduBVpkA0DiC4YTDoz4u7gtdOD7crgNdmQ0050crxlZP')
    .catch(err => {
        console.error("Stripe failed to load:", err);
        return null;
    });

const PaymentContext = createContext();

export const usePayment = () => useContext(PaymentContext);

export const PaymentProvider = ({ children }) => {
    const { user } = useAuth();
    const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false);
    const [isStripeModalOpen, setIsStripeModalOpen] = useState(false);
    const [paymentData, setPaymentData] = useState({ amount: 0, onSuccess: () => { } });
    const [stripe, setStripe] = useState(null);

    useEffect(() => {
        stripePromise.then(s => setStripe(s)).catch(() => setStripe(null));
    }, []);

    const openPaymentMethod = (amount, onSuccess) => {
        setPaymentData({ amount, onSuccess });
        setIsSelectionModalOpen(true);
    };

    const handleStripeSelect = () => {
        setIsSelectionModalOpen(false);
        setIsStripeModalOpen(true);
    };

    const handleRazorpaySelect = async () => {
        setIsSelectionModalOpen(false);
        const toastId = toast.loading("Initializing Razorpay...");
        try {
            const { data: orderData } = await axios.post('/api/v1/payments/create-razorpay-order', {
                amount: paymentData.amount
            });

            if (orderData.mock || (orderData.orderId && orderData.orderId.startsWith('order_mock_'))) {
                toast("Running in MOCK MODE (Key invalid/missing)", { icon: '⚠️' });
                setTimeout(() => {
                    toast.success("Mock Payment Successful!");
                    paymentData.onSuccess("pay_mock_" + Date.now());
                }, 1500);
                return;
            }

            if (!window.Razorpay) {
                toast.error("Razorpay SDK not loaded");
                console.error("Razorpay script missing");
                return;
            }

            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: "INR",
                name: "E-Learn Platform",
                description: "Enroll in Course",
                image: "https://via.placeholder.com/150",
                order_id: orderData.orderId,
                handler: function (response) {
                    toast.success("Payment Successful!");
                    paymentData.onSuccess(response.razorpay_payment_id);
                },
                prefill: {
                    name: user?.firstname + " " + user?.lastname,
                    email: user?.email,
                },
                theme: {
                    color: "#8b5cf6"
                }
            };

            const rzp1 = new window.Razorpay(options);
            rzp1.on('payment.failed', function (response) {
                toast.error(response.error.description);
            });
            rzp1.open();
        } catch (error) {
            console.error("Razorpay Error:", error);
            if (error.response?.data?.error) {
                toast.error(`Error: ${error.response.data.error}`);
            } else {
                toast.error("Failed to initialize Razorpay");
            }
        } finally {
            toast.dismiss(toastId);
        }
    };

    return (
        <PaymentContext.Provider value={{ openPaymentMethod }}>
            {stripe ? (
                <Elements stripe={stripePromise}>
                    {children}
                    {isStripeModalOpen && (
                        <StripePaymentModal
                            data={paymentData}
                            onClose={() => setIsStripeModalOpen(false)}
                        />
                    )}
                </Elements>
            ) : (
                <>
                    {children}
                    {isStripeModalOpen && (
                        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-xl">
                            <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl text-center space-y-4">
                                <h3 className="text-xl font-bold">Stripe Unavailable</h3>
                                <button className="btn-primary" onClick={() => setIsStripeModalOpen(false)}>Close</button>
                            </div>
                        </div>
                    )}
                </>
            )}

            {isSelectionModalOpen && (
                <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-md">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-[450px] rounded-[2rem] p-8 shadow-2xl animate-fade-in">
                        <h3 className="text-2xl font-bold mb-2 text-center">Choose Payment Method</h3>
                        <p className="text-center text-slate-500 dark:text-slate-400 mb-8">Complete your enrollment safely</p>

                        <div className="flex flex-col gap-4">
                            <button
                                onClick={handleStripeSelect}
                                className="flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-100 dark:border-slate-800 hover:border-primary transition-all text-left"
                            >
                                <div className="w-12 h-12 rounded-xl bg-[#635bff] flex items-center justify-center text-white">
                                    <CreditCard size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">Stripe</h4>
                                    <p className="text-sm text-slate-500">International Cards</p>
                                </div>
                            </button>

                            <button
                                onClick={handleRazorpaySelect}
                                className="flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-100 dark:border-slate-800 hover:border-primary transition-all text-left"
                            >
                                <div className="w-12 h-12 rounded-xl bg-[#3395ff] flex items-center justify-center text-white">
                                    <Wallet size={24} />
                                </div>
                                <div>
                                    <h4 className="font-bold text-lg">Razorpay</h4>
                                    <p className="text-sm text-slate-500">UPI, NetBanking, Cards</p>
                                </div>
                            </button>
                        </div>

                        <button
                            onClick={() => setIsSelectionModalOpen(false)}
                            className="w-full py-4 mt-8 text-slate-500 font-semibold hover:text-slate-700 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </PaymentContext.Provider>
    );
};

const StripePaymentModal = ({ data, onClose }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) return;

        setIsProcessing(true);

        try {
            const { data: { clientSecret } } = await axios.post('/api/v1/payments/create-payment-intent', {
                amount: data.amount,
                currency: 'usd'
            });

            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                }
            });

            if (result.error) {
                toast.error(result.error.message);
            } else {
                if (result.paymentIntent.status === 'succeeded') {
                    toast.success("Payment successful!");
                    data.onSuccess(result.paymentIntent.id);
                    onClose();
                }
            }
        } catch (error) {
            toast.error("Payment failed");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/60 backdrop-blur-xl">
            <div className="bg-white dark:bg-slate-900 w-full max-w-[450px] rounded-[2rem] overflow-hidden shadow-2xl">
                <div className="bg-gradient-to-br from-primary to-secondary p-8 text-white relative">
                    <button onClick={onClose} className="absolute top-6 right-6 text-white/60 hover:text-white text-3xl">×</button>
                    <h3 className="text-2xl font-bold mb-1">Secure Checkout</h3>
                    <p className="text-white/80 text-sm">International Payment Gateway</p>
                    <div className="mt-6 flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold">₹{data.amount}</span>
                        <span className="text-white/90 text-sm font-bold tracking-widest uppercase">INR</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8">
                    <div className="mb-8">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Card Details</label>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                            <CardElement options={{
                                style: {
                                    base: { fontSize: '16px', color: '#1e293b', '::placeholder': { color: '#94a3b8' } },
                                    invalid: { color: '#ef4444' },
                                },
                            }} />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={!stripe || isProcessing}
                        className="w-full py-4 rounded-xl bg-primary text-white font-bold shadow-lg shadow-primary/30 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                        {isProcessing ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : 'Pay Now via Stripe'}
                    </button>

                    <p className="mt-6 text-center text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                        Powered by 128-bit SSL Encryption • Verified by Visa & Mastercard
                    </p>
                </form>
            </div>
        </div>
    );
};
