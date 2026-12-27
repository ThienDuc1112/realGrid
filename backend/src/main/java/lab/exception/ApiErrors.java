package lab.exception;

import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import static org.springframework.http.HttpStatus.*;

@RestControllerAdvice
public class ApiErrors {
    record Problem(String code, String message, Map<String,String> fields) {}

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(BAD_REQUEST)
    Problem invalid(MethodArgumentNotValidException e) {
        var fields = new HashMap<String,String>();
        e.getFieldErrors().forEach(err -> fields.put(err.getField(),err.getDefaultMessage()));
        return new Problem("VALIDATION","Dữ liệu không hợp lệ",fields);
    }

    @ExceptionHandler({IllegalArgumentException.class, MethodArgumentTypeMismatchException.class,
        HttpMessageNotReadableException.class})
    @ResponseStatus(BAD_REQUEST)
    Problem badRequest() {
        return new Problem("BAD_REQUEST","Kiểm tra tham số và dữ liệu gửi lên",Map.of());
    }

    @ExceptionHandler(NoSuchElementException.class)
    @ResponseStatus(NOT_FOUND)
    Problem missing() {
        return new Problem("NOT_FOUND","Không tìm thấy bản ghi",Map.of());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    @ResponseStatus(CONFLICT)
    Problem conflict() {
        return new Problem("CONFLICT","Trùng tên, trùng SKU hoặc dữ liệu đang được sử dụng",Map.of());
    }
}
