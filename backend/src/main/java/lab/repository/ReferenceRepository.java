package lab.repository;

import lab.entity.NamedRecord;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.NoRepositoryBean;

@NoRepositoryBean
public interface ReferenceRepository<T extends NamedRecord> extends JpaRepository<T,Long> {
    Page<T> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
