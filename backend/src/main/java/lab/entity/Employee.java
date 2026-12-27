package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Getter
@lombok.Setter
@Entity
public class Employee extends RecordId {
    @Column(nullable=false, unique=true)
    private String employeeCode;
    @Column(nullable=false)
    private String fullName;
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    private Department department;
    @Column(nullable=false)
    private String positionName;
    @Column(nullable=false, precision=19, scale=2)
    private java.math.BigDecimal salary;
    @Column(nullable=false)
    private String email;
    @Column(nullable=true)
    private String phone;
    @Column(nullable=false)
    private java.time.LocalDate hireDate;
    @Column(nullable=false)
    private String employmentStatus;
    @Column(nullable=false)
    private int performanceScore;
}
