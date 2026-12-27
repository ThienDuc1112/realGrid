package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Getter
@lombok.Setter
@Entity
public class Customer extends RecordId {
    @Column(nullable=false, unique=true)
    private String customerCode;
    @Column(nullable=false)
    private String customerName;
    @Column(nullable=false)
    private String email;
    @Column(nullable=true)
    private String phone;
    @Column(nullable=false)
    private String country;
    @Column(nullable=false)
    private String city;
    @Column(nullable=false)
    private String customerType;
    @Column(nullable=false)
    private String loyaltyLevel;
    @Column(nullable=false)
    private java.time.Instant registeredAt;
}
