package lab.entity;

import jakarta.persistence.*;
import lombok.Getter;

@Getter
@MappedSuperclass
public abstract class RecordId {
    @Id
    @SequenceGenerator(name="labIds", sequenceName="lab_ids", initialValue=1000000, allocationSize=1)
    @GeneratedValue(strategy=GenerationType.SEQUENCE, generator="labIds")
    private Long id;
}
