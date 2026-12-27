package lab.service;

import lab.dto.CustomerData.*;
import lab.dto.Api.Result;
import lab.entity.Customer;
import lab.repository.CustomerRepository;
import lab.repository.SalesOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Pageable;
import lombok.RequiredArgsConstructor;
import java.util.*;
import java.util.stream.Collectors;
import java.math.BigDecimal;
import java.time.Instant;

@Service
@Transactional(readOnly=true)
@RequiredArgsConstructor
public class CustomerService {
    private final CustomerRepository repo;
    private final SalesOrderRepository sales;

    public Result<Row> list(String keyword, String country, String city, String loyalty, Pageable page) {
        var rows = repo.search(keyword.strip(), country, city, loyalty, page);
        var totals = sales.totals(rows.map(Customer::getId).getContent()).stream()
            .collect(Collectors.toMap(SalesOrderRepository.Totals::getCustomerId, t -> t));
        return Result.of(rows.map(r -> dto(r,totals.get(r.getId()))));
    }

    private Row dto(Customer r,SalesOrderRepository.Totals totals) {
        return new Row(r.getId(),r.getCustomerCode(),
            r.getCustomerName(),
            r.getEmail(),
            r.getPhone(),
            r.getCountry(),
            r.getCity(),
            r.getCustomerType(),
            r.getLoyaltyLevel(),
            r.getRegisteredAt(),totals==null ? 0 : totals.getOrders(),totals==null ? BigDecimal.ZERO : totals.getSpent());
    }

    public Row get(long id) {
        return dto(repo.findById(id).orElseThrow(),sales.totals(List.of(id)).stream().findFirst().orElse(null));
    }

    @Transactional
    public Row save(Long id, Input input) {
        var r = id==null ? new Customer() : repo.findById(id).orElseThrow();
        if (id==null) r.setRegisteredAt(Instant.now());
        r.setCustomerCode(input.customerCode().strip());
        r.setCustomerName(input.customerName().strip());
        r.setEmail(input.email().strip());
        r.setPhone(input.phone());
        r.setCountry(input.country().strip());
        r.setCity(input.city().strip());
        r.setCustomerType(input.customerType().strip());
        r.setLoyaltyLevel(input.loyaltyLevel().strip());
        return get(repo.saveAndFlush(r).getId());
    }

    @Transactional
    public void delete(long id) {
        repo.delete(repo.findById(id).orElseThrow());
        repo.flush();
    }
}
