package com.enterprise.realgrid.service;

import com.enterprise.realgrid.dto.ApiDto.PageQuery;
import com.enterprise.realgrid.dto.ApiDto.Result;
import com.enterprise.realgrid.dto.CustomerDto.Input;
import com.enterprise.realgrid.dto.CustomerDto.Row;
import com.enterprise.realgrid.mapper.CustomerMapper;
import java.time.Instant;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class CustomerService {
    private final CustomerMapper customers;

    public Result<Row> list(String keyword, String country, String city, String loyalty, PageQuery page) {
        String kw = keyword.strip();
        String c = country.strip();
        String ct = city.strip();
        String l = loyalty.strip();
        return Result.of(customers.search(kw, c, ct, l, page), customers.count(kw, c, ct, l), page);
    }

    public Row get(long id) {
        Row row = customers.findById(id);
        if (row == null) throw new NoSuchElementException();
        return row;
    }

    @Transactional
    public Row save(Long id, Input input) {
        var r = new CustomerMapper.Record();
        r.setCustomerCode(input.getCustomerCode().strip());
        r.setCustomerName(input.getCustomerName().strip());
        r.setEmail(input.getEmail().strip());
        r.setPhone(input.getPhone());
        r.setCountry(input.getCountry().strip());
        r.setCity(input.getCity().strip());
        r.setCustomerType(input.getCustomerType().strip());
        r.setLoyaltyLevel(input.getLoyaltyLevel().strip());

        if (id == null) {
            r.setRegisteredAt(Instant.now());
            customers.insert(r);
            return get(r.getId());
        }
        get(id);
        r.setId(id);
        customers.update(r);
        return get(id);
    }

    @Transactional
    public void delete(long id) {
        get(id);
        customers.deleteById(id);
    }
}
