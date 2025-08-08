-- generator client {
--   provider = "prisma-client-js"
--   output   = "../src/generated/prisma"
-- }

-- datasource db {
--   provider = "postgresql"
--   url      = env("DATABASE_URL")
-- }

-- model branches {
--   id             BigInt   @id @default(autoincrement())
--   created_at     DateTime @default(now()) @db.Timestamptz(6)
--   name           String?
--   location       String?
--   contact_number String?
--   email          String?
--   status         String?
-- }


-- model Customer {
--   id            String     @id @default(uuid())
--   name          String
--   phone         String
--   email         String?
--   address       String?

--   loyaltyPoints Int        @default(0)
--   tags          String[]   // Array of strings
--   avatar        String?
--   notes         String?
--   createdAt     DateTime   @default(now())
  
--        // Relation to sales/invoices
-- }


-- model inventory {
--   id              BigInt    @id(map: "inventories_pkey") @default(autoincrement())
--   created_at      DateTime  @default(now()) @db.Timestamptz(6)
--   product_id      BigInt?
--   quantity        Decimal?  @db.Decimal
--   low_stock_limit Decimal?  @db.Decimal
--   location        String?
--   remarks         String?
--   products        products? @relation(fields: [product_id], references: [id], onDelete: NoAction, onUpdate: NoAction, map: "inventories_product_id_fkey")
-- }

-- model inventory_logs {
--   id               BigInt    @id @default(autoincrement())
--   created_at       DateTime  @default(now()) @db.Timestamptz(6)
--   product_id       BigInt?
--   change_type      String?
--   quantity_changed Decimal?  @db.Decimal
--   reason           String?
--   user_id          BigInt?
--   products         products? @relation(fields: [product_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
--   users            users?    @relation(fields: [user_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
-- }

-- model inventory_transactions {
--   id               BigInt     @id @default(autoincrement())
--   created_at       DateTime   @default(now()) @db.Timestamptz(6)
--   product_id       BigInt?
--   quantity_changed Decimal?   @db.Decimal
--   change_type      String?
--   source_type      String?
--   sale_id          BigInt?
--   supplier_id      BigInt?
--   user_id          BigInt?
--   products         products?  @relation(fields: [product_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
--   sales            sales?     @relation(fields: [sale_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
--   suppliers        suppliers? @relation(fields: [supplier_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
--   users            users?     @relation(fields: [user_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
-- }

-- model order_items {
--   id         BigInt    @id @default(autoincrement())
--   created_at DateTime  @default(now()) @db.Timestamptz(6)
--   order_id   BigInt?
--   product_id BigInt?
--   quantity   BigInt?
--   price      Decimal?  @db.Decimal
--   orders     orders?   @relation(fields: [order_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
--   products   products? @relation(fields: [product_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
-- }

-- model orders {
--   id            BigInt        @id @default(autoincrement())
--   created_at    DateTime      @default(now()) @db.Timestamptz(6)
--   total         Decimal?      @db.Decimal
--   subtotal      Decimal?      @db.Decimal
--   tax           Decimal?      @db.Decimal
--   status        String?       @default("pending")
--   customer_name String?       @default("'Tauheed'")
--   order_items   order_items[]
--   sales         sales[]
-- }

-- model products {
--   id                     BigInt                   @id @default(autoincrement())
--   created_at             DateTime                 @default(now()) @db.Timestamptz(6)
--   name                   String?
--   sku                    String?
--   price                  Decimal?                 @db.Decimal
--   description            String?
--   category               String?
--   supplier               String?
--   images                 String?
--   quantity               String?                  @default("2")
--   inventory              inventory[]
--   inventory_logs         inventory_logs[]
--   inventory_transactions inventory_transactions[]
--   order_items            order_items[]
--   sale_items             sale_items[]
-- }

-- model sale_items {
--   id         BigInt    @id @default(autoincrement())
--   created_at DateTime  @default(now()) @db.Timestamptz(6)
--   sale_id    BigInt?
--   product_id BigInt?
--   quantity   Decimal?  @db.Decimal
--   price      Decimal?  @db.Decimal
--   subtotal   Decimal?  @db.Decimal
--   products   products? @relation(fields: [product_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
--   sales      sales?    @relation(fields: [sale_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
-- }

-- model sales {
--   id                     BigInt                   @id @default(autoincrement())
--   created_at             DateTime                 @default(now()) @db.Timestamptz(6)
--   customer_name          String?
--   total_amount           Decimal?                 @default(0) @db.Decimal
--   payment_method         String?
--   user_id                BigInt?
--   order_id               BigInt?
--   inventory_transactions inventory_transactions[]
--   sale_items             sale_items[]
--   orders                 orders?                  @relation(fields: [order_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
--   users                  users?                   @relation(fields: [user_id], references: [id], onDelete: NoAction, onUpdate: NoAction)
-- }

-- model suppliers {
--   id                     BigInt                   @id @default(autoincrement())
--   created_at             DateTime                 @default(now()) @db.Timestamptz(6)
--   name                   String?
--   contact                String?
--   email                  String?
--   address                String?
--   inventory_transactions inventory_transactions[]
-- }

-- model users {
--   id                     BigInt                   @id @default(autoincrement())
--   created_at             DateTime                 @default(now()) @db.Timestamptz(6)
--   name                   String?
--   role                   String?
--   email                  String?
--   inventory_logs         inventory_logs[]
--   inventory_transactions inventory_transactions[]
--   sales                  sales[]
-- }
-- Create tables
-- CREATE TABLE "branches" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "name" TEXT,
--     "location" TEXT,
--     "contact_number" TEXT,
--     "email" TEXT,
--     "status" TEXT,

--     CONSTRAINT "branches_pkey" PRIMARY KEY ("id")
-- );

-- CREATE TABLE "Customer" (
--     "id" TEXT NOT NULL DEFAULT gen_random_uuid(),
--     "name" TEXT NOT NULL,
--     "phone" TEXT NOT NULL,
--     "email" TEXT,
--     "address" TEXT,
--     "loyaltyPoints" INTEGER NOT NULL DEFAULT 0,
--     "tags" TEXT[],
--     "avatar" TEXT,
--     "notes" TEXT,
--     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

--     CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
-- );

-- CREATE TABLE "products" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "name" TEXT,
--     "sku" TEXT,
--     "price" DECIMAL,
--     "description" TEXT,
--     "category" TEXT,
--     "supplier" TEXT,
--     "images" TEXT,
--     "quantity" TEXT DEFAULT '2',

--     CONSTRAINT "products_pkey" PRIMARY KEY ("id")
-- );

-- CREATE TABLE "suppliers" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "name" TEXT,
--     "contact" TEXT,
--     "email" TEXT,
--     "address" TEXT,

--     CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
-- );

-- CREATE TABLE "users" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "name" TEXT,
--     "role" TEXT,
--     "email" TEXT,

--     CONSTRAINT "users_pkey" PRIMARY KEY ("id")
-- );

-- CREATE TABLE "inventory" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "product_id" BIGINT,
--     "quantity" DECIMAL,
--     "low_stock_limit" DECIMAL,
--     "location" TEXT,
--     "remarks" TEXT,

--     CONSTRAINT "inventories_pkey" PRIMARY KEY ("id"),
--     CONSTRAINT "inventories_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
-- );

-- CREATE TABLE "inventory_logs" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "product_id" BIGINT,
--     "change_type" TEXT,
--     "quantity_changed" DECIMAL,
--     "reason" TEXT,
--     "user_id" BIGINT,

--     CONSTRAINT "inventory_logs_pkey" PRIMARY KEY ("id"),
--     CONSTRAINT "inventory_logs_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
--     CONSTRAINT "inventory_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
-- );

-- CREATE TABLE "orders" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "total" DECIMAL,
--     "subtotal" DECIMAL,
--     "tax" DECIMAL,
--     "status" TEXT DEFAULT 'pending',
--     "customer_name" TEXT DEFAULT 'Tauheed',

--     CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
-- );

-- CREATE TABLE "order_items" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "order_id" BIGINT,
--     "product_id" BIGINT,
--     "quantity" BIGINT,
--     "price" DECIMAL,

--     CONSTRAINT "order_items_pkey" PRIMARY KEY ("id"),
--     CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
--     CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
-- );

-- CREATE TABLE "sales" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "customer_name" TEXT,
--     "total_amount" DECIMAL DEFAULT 0,
--     "payment_method" TEXT,
--     "user_id" BIGINT,
--     "order_id" BIGINT,

--     CONSTRAINT "sales_pkey" PRIMARY KEY ("id"),
--     CONSTRAINT "sales_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
--     CONSTRAINT "sales_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
-- );

-- CREATE TABLE "sale_items" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "sale_id" BIGINT,
--     "product_id" BIGINT,
--     "quantity" DECIMAL,
--     "price" DECIMAL,
--     "subtotal" DECIMAL,

--     CONSTRAINT "sale_items_pkey" PRIMARY KEY ("id"),
--     CONSTRAINT "sale_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
--     CONSTRAINT "sale_items_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
-- );

-- CREATE TABLE "inventory_transactions" (
--     "id" BIGSERIAL NOT NULL,
--     "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     "product_id" BIGINT,
--     "quantity_changed" DECIMAL,
--     "change_type" TEXT,
--     "source_type" TEXT,
--     "sale_id" BIGINT,
--     "supplier_id" BIGINT,
--     "user_id" BIGINT,

--     CONSTRAINT "inventory_transactions_pkey" PRIMARY KEY ("id"),
--     CONSTRAINT "inventory_transactions_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
--     CONSTRAINT "inventory_transactions_sale_id_fkey" FOREIGN KEY ("sale_id") REFERENCES "sales"("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
--     CONSTRAINT "inventory_transactions_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE NO ACTION ON UPDATE NO ACTION,
--     CONSTRAINT "inventory_transactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
-- );

-- -- Create indexes
-- CREATE INDEX "inventory_product_id_idx" ON "inventory"("product_id");
-- CREATE INDEX "inventory_logs_product_id_idx" ON "inventory_logs"("product_id");
-- CREATE INDEX "inventory_logs_user_id_idx" ON "inventory_logs"("user_id");
-- CREATE INDEX "inventory_transactions_product_id_idx" ON "inventory_transactions"("product_id");
-- CREATE INDEX "inventory_transactions_sale_id_idx" ON "inventory_transactions"("sale_id");
-- CREATE INDEX "inventory_transactions_supplier_id_idx" ON "inventory_transactions"("supplier_id");
-- CREATE INDEX "inventory_transactions_user_id_idx" ON "inventory_transactions"("user_id");
-- CREATE INDEX "order_items_order_id_idx" ON "order_items"("order_id");
-- CREATE INDEX "order_items_product_id_idx" ON "order_items"("product_id");
-- CREATE INDEX "sale_items_product_id_idx" ON "sale_items"("product_id");
-- CREATE INDEX "sale_items_sale_id_idx" ON "sale_items"("sale_id");
-- CREATE INDEX "sales_order_id_idx" ON "sales"("order_id");
-- CREATE INDEX "sales_user_id_idx" ON "sales"("user_id");