package com.elearning.controller;

import com.stripe.Stripe;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;

@RestController
@RequestMapping("/api/v1/payments")
public class PaymentController {

    @Value("${stripe.api.key}")
    private String stripeApiKey;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    @PostMapping("/create-payment-intent")
    public ResponseEntity<Map<String, String>> createPaymentIntent(@RequestBody Map<String, Object> data) {
        Stripe.apiKey = stripeApiKey;
        try {
            long amount = Math.round(Double.parseDouble(data.get("amount").toString()) * 100);
            String currency = data.get("currency") != null ? data.get("currency").toString() : "usd";

            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(amount)
                    .setCurrency(currency)
                    .setAutomaticPaymentMethods(
                            PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                    .setEnabled(true)
                                    .build())
                    .build();

            PaymentIntent intent = PaymentIntent.create(params);

            Map<String, String> response = new HashMap<>();
            response.put("clientSecret", intent.getClientSecret());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/create-razorpay-order")
    public ResponseEntity<Map<String, String>> createRazorpayOrder(@RequestBody Map<String, Object> data) {
        try {
            if (razorpayKeySecret.contains("placeholder") || razorpayKeySecret.length() < 10) {
                Map<String, String> response = new HashMap<>();
                response.put("orderId", "order_mock_" + System.currentTimeMillis());
                response.put("keyId", "rzp_test_mock");
                response.put("mock", "true");
                return ResponseEntity.ok(response);
            }

            RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            JSONObject orderRequest = new JSONObject();
            long amount = Math.round(Double.parseDouble(data.get("amount").toString()) * 100);
            orderRequest.put("amount", amount);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "txn_" + System.currentTimeMillis());

            Order order = razorpay.orders.create(orderRequest);

            Map<String, String> response = new HashMap<>();
            response.put("orderId", order.get("id"));
            response.put("keyId", razorpayKeyId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            if (e.getMessage().contains("authenticate")) {
                Map<String, String> response = new HashMap<>();
                response.put("orderId", "order_mock_" + System.currentTimeMillis());
                response.put("keyId", "rzp_test_mock");
                response.put("mock", "true");
                return ResponseEntity.ok(response);
            }

            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}
