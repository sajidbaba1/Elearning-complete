package com.elearning.service;

import com.elearning.model.Enrollment;
import com.elearning.model.Transaction;
import com.elearning.repository.EnrollmentRepository;
import com.elearning.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class RevenueService {

    private final TransactionRepository transactionRepository;
    private final EnrollmentRepository enrollmentRepository;

    public Map<String, Object> getDetailedRevenue() {
        List<Transaction> transactions = transactionRepository.findAll();
        List<Enrollment> enrollments = enrollmentRepository.findAll();

        Map<String, Object> report = new HashMap<>();

        // Overall stats
        double totalVolume = transactions.stream()
                .filter(t -> "ENROLLMENT".equals(t.getType().name()) || "DEPOSIT".equals(t.getType().name()))
                .mapToDouble(Transaction::getAmount).sum();

        double totalCommission = transactions.stream()
                .filter(t -> "COMMISSION".equals(t.getType().name()))
                .mapToDouble(Transaction::getAmount).sum();

        report.put("totalVolume", totalVolume);
        report.put("totalCommission", totalCommission);
        report.put("totalEnrollments", enrollments.size());

        // Revenue by month (last 6 months)
        List<Map<String, Object>> monthlyRevenue = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy");
        for (int i = 5; i >= 0; i--) {
            LocalDateTime start = LocalDateTime.now().minusMonths(i).withDayOfMonth(1).withHour(0).withMinute(0);
            LocalDateTime end = start.plusMonths(1);

            double monthRev = transactions.stream()
                    .filter(t -> t.getCreatedAt().isAfter(start) && t.getCreatedAt().isBefore(end))
                    .filter(t -> "COMMISSION".equals(t.getType().name()))
                    .mapToDouble(Transaction::getAmount).sum();

            Map<String, Object> monthData = new HashMap<>();
            monthData.put("month", start.format(formatter));
            monthData.put("revenue", monthRev);
            monthlyRevenue.add(monthData);
        }
        report.put("monthlyRevenue", monthlyRevenue);

        // Revenue by Course Category
        Map<String, Double> categoryRevenue = new HashMap<>();
        enrollments.forEach(e -> {
            String category = e.getCourse().getCategory().name();
            categoryRevenue.put(category, categoryRevenue.getOrDefault(category, 0.0) + e.getPaidAmount() * 0.1);
        });
        report.put("categoryRevenue", categoryRevenue);

        return report;
    }
}
