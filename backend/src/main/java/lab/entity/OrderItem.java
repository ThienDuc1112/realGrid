package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Getter
@lombok.Setter
@Entity
public class OrderItem extends RecordId {
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private SalesOrder salesOrder;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Product product;
    @Column(nullable=false)
    private int quantity;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal unitPrice;
}
