package com.weekend;
import java.math.BigDecimal;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
@RestController
@RequestMapping("/api")
public class EventController {
 private final JdbcTemplate db;
 public EventController(JdbcTemplate db){this.db=db;}
 public record Experience(long id,String title,String category,String date,String location,BigDecimal price,String image,String description){}
 public record Booking(long id,long eventId,String eventTitle,String name,String email,int guests,BigDecimal total){}
 public record BookingRequest(@Positive long eventId,@NotBlank @Size(max=100) String name,@NotBlank @Email @Size(max=150) String email,@Min(1) @Max(6) int guests){}
 @GetMapping("/events") public List<Experience> events(){return db.query("SELECT * FROM experiences ORDER BY id",(r,n)->new Experience(r.getLong("id"),r.getString("title"),r.getString("category"),r.getString("event_date"),r.getString("location"),r.getBigDecimal("price"),r.getString("image"),r.getString("description")));}
 @GetMapping("/bookings") public List<Booking> bookings(){return db.query("SELECT b.*,e.title FROM bookings b JOIN experiences e ON b.event_id=e.id ORDER BY b.id DESC",(r,n)->new Booking(r.getLong("id"),r.getLong("event_id"),r.getString("title"),r.getString("guest_name"),r.getString("email"),r.getInt("guests"),r.getBigDecimal("total")));}
 @PostMapping("/bookings") @ResponseStatus(HttpStatus.CREATED) public Booking book(@Valid @RequestBody BookingRequest request){
  Experience event=events().stream().filter(e->e.id()==request.eventId()).findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Event not found"));
  BigDecimal total=event.price().multiply(BigDecimal.valueOf(request.guests()));
  var keys=new GeneratedKeyHolder();
  db.update(connection->{var s=connection.prepareStatement("INSERT INTO bookings(event_id,guest_name,email,guests,total) VALUES (?,?,?,?,?)",new String[]{"id"});s.setLong(1,event.id());s.setString(2,request.name().trim());s.setString(3,request.email());s.setInt(4,request.guests());s.setBigDecimal(5,total);return s;},keys);
  return new Booking(keys.getKey().longValue(),event.id(),event.title(),request.name().trim(),request.email(),request.guests(),total);
 }
 @DeleteMapping("/bookings/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void cancel(@PathVariable long id){if(db.update("DELETE FROM bookings WHERE id=?",id)==0)throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Booking not found");}
}
