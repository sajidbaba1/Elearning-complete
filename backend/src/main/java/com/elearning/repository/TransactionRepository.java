package com.elearning.repository;

import com.elearning.model.Transaction;
import com.elearning.model.Wallet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
    List<Transaction> findByWalletOrderByCreatedAtDesc(Wallet wallet);
}
