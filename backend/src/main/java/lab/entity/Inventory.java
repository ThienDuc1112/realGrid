package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Getter
@lombok.Setter
@Entity
@Table(uniqueConstraints=@UniqueConstraint(columnNames={"warehouse_id","product_id"}))
public class Inventory extends RecordId {
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Warehouse warehouse;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Product product;
    @Column(nullable=false)
    private int quantity;
    @Column(nullable=false)
    private int reservedQuantity;
    @Column(nullable=false)
    private int reorderLevel;
    @Column(nullable=true)
    private String location;
    @Column(nullable=false)
    private java.time.Instant lastUpdated;
}
