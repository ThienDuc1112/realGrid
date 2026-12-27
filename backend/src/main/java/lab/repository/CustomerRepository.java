package lab.repository;

import lab.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    
    @org.springframework.data.jpa.repository.Query("""
        select r from Customer r where (:country='' or lower(r.country)=lower(:country))
        and (:city='' or lower(r.city)=lower(:city))
        and (:loyalty='' or r.loyaltyLevel=:loyalty)
        and (locate(lower(:keyword),lower(r.customerName))>0 or locate(lower(:keyword),lower(r.customerCode))>0 or locate(lower(:keyword),lower(r.email))>0)
        """)
    org.springframework.data.domain.Page<Customer> search(String keyword, String country, String city, String loyalty,
        org.springframework.data.domain.Pageable page);
    org.springframework.data.domain.Page<Customer> findByCustomerNameContainingIgnoreCaseOrCustomerCodeContainingIgnoreCase(
        String name,String code,org.springframework.data.domain.Pageable pageable);
}
