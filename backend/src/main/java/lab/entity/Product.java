package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(indexes=@Index(columnList="product_name"))
public class Product extends RecordId {
    @Column(nullable=false, unique=true)
    private String sku;
    @Column(nullable=false)
    private String productName;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Category category;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Brand brand;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal price;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal cost;
    @Column(nullable=false)
    private String status;
    @Column(nullable=false)
    private boolean active;
    @Column(nullable=false)
    private java.time.Instant createdAt;
    @Column(nullable=false)
    private java.time.Instant updatedAt;
}
