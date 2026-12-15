# Справочник приложения

## Маршруты

Пути относительно корня. Параметры в угловых скобках заменяются значениями. Стандартные страницы администрирования и отладочные маршруты опущены. Имена нужны для Django reverse().

Путь | Имя
---|---
`/control/` | `control_dashboard`
`/control/products/` | `control_products`
`/control/products/new/` | `control_product_create`
`/control/products/<int:pk>/` | `control_product_edit`
`/control/categories/` | `control_categories`
`/control/categories/new/` | `control_category_create`
`/control/categories/<int:pk>/` | `control_category_edit`
`/control/content/` | `control_content`
`/control/content/new/` | `control_content_create`
`/control/content/<int:pk>/` | `control_content_edit`
`/control/orders/` | `control_orders`
`/control/users/` | `control_users`
`/control/analytics/` | `control_analytics`
`/control/web-analytics/` | `control_web_analytics`
`/control/staff/` | `control_staff`
`/control/staff/new/` | `control_staff_create`
`/control/staff/<int:pk>/` | `control_staff_edit`
`/control/service/` | `control_service`
`/login/` | `login`
`/logout/` | `logout`
`/` | `home`
`/catalog/` | `catalog`
`/products/<slug:slug>/` | `product_detail`
`/cart/` | `cart`
`/checkout/` | `checkout`
`/orders/<str:order_number>/payment/` | `order_payment`
`/orders/<str:order_number>/` | `order_detail`
`/account/` | `account`
`/register/` | `register`
`/password-reset/` | `password_reset`
`/api/products/` | `api_products`
`/api/catalog-meta/` | `api_catalog_meta`
`/api/cart/` | `api_cart`
`/api/account/` | `api_account`

## Модель данных

Указаны поля ORM. Стрелка обозначает связанную модель, знак вопроса допускает NULL.

### shop.Category

Поле | Тип и связь
---|---
`id` | BigAutoField
`name` | CharField
`slug` | SlugField
`description` | TextField
`sort_order` | PositiveIntegerField
`is_active` | BooleanField

### shop.Product

Поле | Тип и связь
---|---
`id` | BigAutoField
`category` | ForeignKey → shop.Category
`name` | CharField
`slug` | SlugField
`brand` | CharField
`description` | TextField
`price` | DecimalField
`old_price` | DecimalField?
`image` | CharField
`stock` | PositiveIntegerField
`color` | CharField
`memory` | CharField
`screen_size` | CharField
`attributes` | JSONField
`is_featured` | BooleanField
`is_active` | BooleanField
`created_at` | DateTimeField

### shop.Order

Поле | Тип и связь
---|---
`id` | BigAutoField
`user` | ForeignKey? → auth.User
`order_number` | CharField
`status` | CharField
`payment_status` | CharField
`total` | DecimalField
`customer_name` | CharField
`phone` | CharField
`email` | CharField
`pickup_code` | CharField
`qr_svg` | TextField
`created_at` | DateTimeField
`paid_at` | DateTimeField?
`ready_at` | DateTimeField?

### shop.OrderItem

Поле | Тип и связь
---|---
`id` | BigAutoField
`order` | ForeignKey → shop.Order
`product` | ForeignKey? → shop.Product
`product_name` | CharField
`price` | DecimalField
`quantity` | PositiveIntegerField

### shop.CustomerProfile

Поле | Тип и связь
---|---
`id` | BigAutoField
`user` | OneToOneField → auth.User
`phone` | CharField
`city` | CharField
`address` | CharField
`marketing_consent` | BooleanField
`updated_at` | DateTimeField

### shop.StaffProfile

Поле | Тип и связь
---|---
`id` | BigAutoField
`user` | OneToOneField → auth.User
`role` | CharField
`is_active` | BooleanField
`created_at` | DateTimeField
`updated_at` | DateTimeField

### shop.SiteContent

Поле | Тип и связь
---|---
`id` | BigAutoField
`key` | SlugField
`title` | CharField
`body` | TextField
`block_type` | CharField
`is_active` | BooleanField
`updated_by` | ForeignKey? → auth.User
`updated_at` | DateTimeField

### shop.PageView

Поле | Тип и связь
---|---
`id` | BigAutoField
`path` | CharField
`full_path` | TextField
`method` | CharField
`status_code` | PositiveSmallIntegerField
`user` | ForeignKey? → auth.User
`session_key` | CharField
`ip_address` | GenericIPAddressField?
`user_agent` | TextField
`referrer` | TextField
`device` | CharField
`is_staff_area` | BooleanField
`created_at` | DateTimeField
