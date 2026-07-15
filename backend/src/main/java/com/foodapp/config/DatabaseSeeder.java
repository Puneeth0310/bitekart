package com.foodapp.config;

import com.foodapp.entity.*;
import com.foodapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public DatabaseSeeder(UserRepository userRepository,
                          RestaurantRepository restaurantRepository,
                          MenuItemRepository menuItemRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            seedUsers();
        }

        if (restaurantRepository.count() == 0) {
            seedRestaurantsAndMenus();
        }
    }

    private void seedUsers() {
        // Customer
        User customer = User.builder()
                .email("customer@biteexpress.com")
                .password(passwordEncoder.encode("password"))
                .firstName("Rajesh")
                .lastName("Kumar")
                .phone("+91 98765 43210")
                .role(Role.CUSTOMER)
                .status("ACTIVE")
                .dob("1995-08-15")
                .gender("Male")
                .profilePictureUrl("https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(customer);

        // Restaurant Owner
        User owner = User.builder()
                .email("owner@biteexpress.com")
                .password(passwordEncoder.encode("password"))
                .firstName("Sanjay")
                .lastName("Sharma")
                .phone("+91 87654 32109")
                .role(Role.RESTAURANT_OWNER)
                .status("ACTIVE")
                .dob("1988-04-20")
                .gender("Male")
                .profilePictureUrl("https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80")
                .bankAccount("918273645019283")
                .bankIfsc("HDFC0001234")
                .build();
        userRepository.save(owner);

        // Delivery Partner
        User delivery = User.builder()
                .email("delivery@biteexpress.com")
                .password(passwordEncoder.encode("password"))
                .firstName("Ramesh")
                .lastName("Patel")
                .phone("+91 76543 21098")
                .role(Role.DELIVERY_PARTNER)
                .status("ACTIVE")
                .dob("1996-12-05")
                .gender("Male")
                .profilePictureUrl("https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80")
                .vehicleType("Motorcycle")
                .vehicleNumber("KA-03-HA-8822")
                .licenseNumber("DL-98273641")
                .aadhaarNumber("5555-4444-3333-2222")
                .panNumber("ABCDE1234F")
                .bankAccount("10029384756")
                .bankIfsc("SBIN0000321")
                .availabilityStatus(true)
                .rating(4.8)
                .build();
        userRepository.save(delivery);

        // Admin
        User admin = User.builder()
                .email("admin@biteexpress.com")
                .password(passwordEncoder.encode("password"))
                .firstName("Asha")
                .lastName("Menon")
                .phone("+91 99999 88888")
                .role(Role.ADMIN)
                .status("ACTIVE")
                .dob("1985-01-30")
                .gender("Female")
                .profilePictureUrl("https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80")
                .build();
        userRepository.save(admin);
    }

    private void seedRestaurantsAndMenus() {
        User owner = userRepository.findByEmail("owner@biteexpress.com").orElse(null);

        // 1. Burger Bistro
        Restaurant burgerBistro = Restaurant.builder()
                .name("Burger Bistro")
                .description("Juicy gourmet burgers, golden crispy fries, and premium thick milkshakes.")
                .cuisineType("Burgers & American")
                .address("12, Park Street, Bengaluru")
                .phone("+91 80 555-0101")
                .imageUrl("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80")
                .coverImageUrl("https://images.unsplash.com/photo-1550547660-d9450f859349?w=1200&auto=format&fit=crop&q=80")
                .gstNumber("29AAAAA1111A1Z1")
                .fssaiLicense("12345678901234")
                .openingHours("11:00 AM - 11:00 PM")
                .deliveryRadius(7.5)
                .bankAccount("918273645019283")
                .bankIfsc("HDFC0001234")
                .rating(4.6)
                .isActive(true)
                .owner(owner)
                .build();
        restaurantRepository.save(burgerBistro);

        menuItemRepository.saveAll(List.of(
                MenuItem.builder()
                        .restaurant(burgerBistro)
                        .name("Classic Cheeseburger")
                        .description("Flame-grilled beef patty with cheddar cheese, lettuce, tomato, pickles, and bistro sauce.")
                        .price(229.00)
                        .imageUrl("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80")
                        .category("Mains")
                        .isVeg(false)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(burgerBistro)
                        .name("Spicy Chicken Burger")
                        .description("Crispy chicken breast tossed in hot glaze, jalapeños, leaf lettuce, and spicy pepper mayo.")
                        .price(279.00)
                        .imageUrl("https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=600&auto=format&fit=crop&q=80")
                        .category("Mains")
                        .isVeg(false)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(burgerBistro)
                        .name("Loaded Cheese Fries")
                        .description("Golden French fries topped with hot cheddar cheese sauce, crispy chives, and caramelized onions.")
                        .price(169.00)
                        .imageUrl("https://images.unsplash.com/photo-1585109649139-366815a0d713?w=600&auto=format&fit=crop&q=80")
                        .category("Sides")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(burgerBistro)
                        .name("Chocolate Fudge Milkshake")
                        .description("Rich chocolate fudge ice cream blended with organic whole milk, whipped cream, and cherry.")
                        .price(149.00)
                        .imageUrl("https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=80")
                        .category("Drinks")
                        .isVeg(true)
                        .isAvailable(true)
                        .build()
        ));

        // 2. Pizza Palace
        Restaurant pizzaPalace = Restaurant.builder()
                .name("Pizza Palace")
                .description("Stone-baked woodfired pizzas with fresh ingredients, house tomato sauce, and local mozzarella.")
                .cuisineType("Italian & Pizza")
                .address("45, Colaba Causeway, Mumbai")
                .phone("+91 22 555-0102")
                .imageUrl("https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600&auto=format&fit=crop&q=80")
                .coverImageUrl("https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=1200&auto=format&fit=crop&q=80")
                .gstNumber("27BBBBB2222B2Z2")
                .fssaiLicense("56789012345678")
                .openingHours("12:00 PM - 12:00 AM")
                .deliveryRadius(6.0)
                .bankAccount("918273645019283")
                .bankIfsc("HDFC0001234")
                .rating(4.7)
                .isActive(true)
                .owner(owner)
                .build();
        restaurantRepository.save(pizzaPalace);

        menuItemRepository.saveAll(List.of(
                MenuItem.builder()
                        .restaurant(pizzaPalace)
                        .name("Margherita Pizza")
                        .description("Simple perfection. San Marzano tomatoes, fresh mozzarella balls, basil leaves, and extra virgin olive oil.")
                        .price(349.00)
                        .imageUrl("https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&auto=format&fit=crop&q=80")
                        .category("Pizza")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(pizzaPalace)
                        .name("Pepperoni Feast")
                        .description("Double pepperoni slices, shredded mozzarella, and signature spiced tomato pizza sauce.")
                        .price(499.00)
                        .imageUrl("https://images.unsplash.com/photo-1628840042765-356cda07504e?w=600&auto=format&fit=crop&q=80")
                        .category("Pizza")
                        .isVeg(false)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(pizzaPalace)
                        .name("Garlic Baguette")
                        .description("Warm toasted baguette loaded with fresh garlic butter, melted cheese, and chopped parsley.")
                        .price(129.00)
                        .imageUrl("https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=600&auto=format&fit=crop&q=80")
                        .category("Starters")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(pizzaPalace)
                        .name("Tiramisu")
                        .description("Classic Italian dessert with espresso-dipped ladyfinger cookies, sweet cocoa powder, and mascarpone cream.")
                        .price(249.00)
                        .imageUrl("https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&auto=format&fit=crop&q=80")
                        .category("Desserts")
                        .isVeg(true)
                        .isAvailable(true)
                        .build()
        ));

        // 3. Spice Route
        Restaurant spiceRoute = Restaurant.builder()
                .name("Spice Route")
                .description("Authentic subcontinental curries, clay-oven tandoori grills, and fresh warm naan breads.")
                .cuisineType("Indian & Curry")
                .address("78, Connaught Place, New Delhi")
                .phone("+91 11 555-0103")
                .imageUrl("https://images.unsplash.com/photo-1585938338392-50a59970d8ee?w=600&auto=format&fit=crop&q=80")
                .coverImageUrl("https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=1200&auto=format&fit=crop&q=80")
                .gstNumber("07CCCCC3333C3Z3")
                .fssaiLicense("90123456789012")
                .openingHours("11:30 AM - 11:30 PM")
                .deliveryRadius(10.0)
                .bankAccount("918273645019283")
                .bankIfsc("HDFC0001234")
                .rating(4.8)
                .isActive(true)
                .owner(owner)
                .build();
        restaurantRepository.save(spiceRoute);

        menuItemRepository.saveAll(List.of(
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Butter Chicken")
                        .description("Tender clay-oven grilled chicken cooked in a rich, velvety, spiced tomato-butter cream gravy.")
                        .price(389.00)
                        .imageUrl("https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=600&auto=format&fit=crop&q=80")
                        .category("Curries")
                        .isVeg(false)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Paneer Tikka Grill")
                        .description("Spiced cottage cheese cubes, bell peppers, and red onions skewered and grilled in the tandoor.")
                        .price(319.00)
                        .imageUrl("https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&auto=format&fit=crop&q=80")
                        .category("Starters")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Butter Garlic Naan")
                        .description("Leavened refined flour flatbread topped with garlic and fresh coriander, baked in tandoor.")
                        .price(79.00)
                        .imageUrl("https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=600&auto=format&fit=crop&q=80")
                        .category("Breads")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Mango Lassi")
                        .description("Refreshing traditional yogurt beverage blended with sweet Alphonso mango pulp.")
                        .price(99.00)
                        .imageUrl("https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=600&auto=format&fit=crop&q=80")
                        .category("Drinks")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Hyderabadi Chicken Biryani")
                        .description("Fragrant basmati rice layered with juicy chicken, spices, and fresh mint.")
                        .price(349.00)
                        .imageUrl("https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=600&auto=format&fit=crop&q=80")
                        .category("Curries")
                        .isVeg(false)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Veg Schezwan Noodles")
                        .description("Spicy wok-tossed noodles packed with colorful vegetables and garlic Schezwan sauce.")
                        .price(199.00)
                        .imageUrl("https://images.unsplash.com/photo-1585032226651-759b368d7246?w=600&auto=format&fit=crop&q=80")
                        .category("Chinese")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Crispy Masala Dosa")
                        .description("Thin crispy crepe made of fermented rice batter, filled with potato bhaji, served with sambhar and coconut chutney.")
                        .price(139.00)
                        .imageUrl("https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=600&auto=format&fit=crop&q=80")
                        .category("South Indian")
                        .isVeg(true)
                        .isAvailable(true)
                        .build(),
                MenuItem.builder()
                        .restaurant(spiceRoute)
                        .name("Quinoa Salad Bowl")
                        .description("A healthy blend of quinoa, fresh cucumber, tomatoes, feta cheese, and lemon vinaigrette.")
                        .price(249.00)
                        .imageUrl("https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&auto=format&fit=crop&q=80")
                        .category("Starters")
                        .isVeg(true)
                        .isAvailable(true)
                        .build()
        ));
    }
}
