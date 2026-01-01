package com.elearning.service;

import com.elearning.model.*;
import com.elearning.repository.TransactionRepository;
import com.elearning.repository.UserRepository;
import com.elearning.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public Wallet getMyWallet(User user) {
        return walletRepository.findByUser(user)
                .orElseGet(() -> {
                    Wallet newWallet = Wallet.builder().user(user).balance(0.0).build();
                    return walletRepository.save(newWallet);
                });
    }

    @Transactional
    public void addFunds(User user, Double amount, String transactionId, String gateway) {
        Wallet wallet = getMyWallet(user);
        wallet.setBalance(wallet.getBalance() + amount);
        walletRepository.save(wallet);

        Transaction transaction = Transaction.builder()
                .wallet(wallet)
                .amount(amount)
                .type(TransactionType.DEPOSIT)
                .status(TransactionStatus.SUCCESS)
                .gateway(gateway)
                .transactionId(transactionId)
                .build();
        transactionRepository.save(transaction);
    }

    @Transactional
    public void transferEnrollmentFunds(User student, User instructor, Double amount) {
        Wallet studentWallet = getMyWallet(student);
        if (studentWallet.getBalance() < amount) {
            throw new RuntimeException("Insufficient funds");
        }

        // 1. Debit Student
        studentWallet.setBalance(studentWallet.getBalance() - amount);
        walletRepository.save(studentWallet);
        createTransaction(studentWallet, amount, TransactionType.ENROLLMENT, TransactionStatus.SUCCESS, "WALLET",
                "EN-" + System.currentTimeMillis());

        // 2. Calculate Commission (10%)
        Double commission = amount * 0.10;
        Double instructorShare = amount - commission;

        // 3. Credit Instructor
        Wallet instructorWallet = getMyWallet(instructor);
        instructorWallet.setBalance(instructorWallet.getBalance() + instructorShare);
        walletRepository.save(instructorWallet);
        createTransaction(instructorWallet, instructorShare, TransactionType.REVENUE, TransactionStatus.SUCCESS,
                "WALLET",
                "REV-" + System.currentTimeMillis());

        // 4. Credit Admin
        User admin = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN || u.getRole() == Role.SUPER_ADMIN)
                .findFirst()
                .orElse(null);

        if (admin != null) {
            Wallet adminWallet = getMyWallet(admin);
            adminWallet.setBalance(adminWallet.getBalance() + commission);
            walletRepository.save(adminWallet);
            createTransaction(adminWallet, commission, TransactionType.COMMISSION, TransactionStatus.SUCCESS, "WALLET",
                    "COM-" + System.currentTimeMillis());
        }
    }

    private void createTransaction(Wallet wallet, Double amount, TransactionType type, TransactionStatus status,
            String gateway, String txId) {
        Transaction tx = Transaction.builder()
                .wallet(wallet)
                .amount(amount)
                .type(type)
                .status(status)
                .gateway(gateway)
                .transactionId(txId)
                .build();
        transactionRepository.save(tx);
    }

    public List<Transaction> getTransactions(User user) {
        Wallet wallet = getMyWallet(user);
        return transactionRepository.findByWalletOrderByCreatedAtDesc(wallet);
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }
}
