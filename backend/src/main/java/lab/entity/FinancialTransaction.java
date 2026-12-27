package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Getter
@lombok.Setter
@Entity
@Table(indexes=@Index(columnList="transaction_date"))
public class FinancialTransaction extends RecordId {
    @Column(nullable=false)
    private java.time.LocalDate transactionDate;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Department department;
    @Column(nullable=false)
    private String category;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal revenue;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal expense;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal tax;
}
