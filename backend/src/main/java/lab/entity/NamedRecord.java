package lab.entity;

import jakarta.persistence.*;
import lombok.*;

@Getter @Setter
@MappedSuperclass
public abstract class NamedRecord extends RecordId {
    @Column(nullable=false, unique=true, length=100)
    private String name;
}
