package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Getter
@lombok.Setter
@Entity
@Table(indexes=@Index(columnList="order_status"))
public class SalesOrder extends RecordId {
    @Column(nullable=false, unique=true)
    private String orderNumber;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Customer customer;
    @Column(nullable=false)
    private java.time.LocalDate orderDate;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal totalAmount;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal discount;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal tax;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal finalAmount;
    @Column(nullable=false)
    private String paymentStatus;
    @Column(nullable=false)
    private String orderStatus;
}
