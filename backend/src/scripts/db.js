import "dotenv/config";
import { sql } from "drizzle-orm";
import { db, pool } from "../db/client.js";
import { products } from "../db/schema.js";

const CATEGORIES = [
    "Electronics",
    "Clothing",
    "Home & Garden",
    "Sports & Outdoors",
    "Books",
    "Toys & Games",
    "Health & Beauty",
    "Automotive",
    "Food & Grocery",
    "Jewelry",
];

const ADJECTIVES = [
    "Premium",
    "Essential",
    "Ultra",
    "Classic",
    "Modern",
    "Vintage",
    "Professional",
    "Compact",
    "Deluxe",
    "Advanced",
    "Lightweight",
    "Heavy-Duty",
    "Ergonomic",
    "Portable",
    "Smart",
    "Wireless",
];

const NOUNS = {
    Electronics: ["Headphones", "Speaker", "Charger", "Keyboard", "Monitor", "Webcam", "Tablet", "Router", "SSD Drive", "USB Hub"],
    Clothing: ["Jacket", "T-Shirt", "Jeans", "Sneakers", "Hoodie", "Dress", "Shorts", "Cap", "Socks", "Belt"],
    "Home & Garden": ["Lamp", "Vase", "Cushion", "Curtain", "Plant Pot", "Rug", "Mirror", "Clock", "Shelf", "Towel"],
    "Sports & Outdoors": ["Yoga Mat", "Dumbbell", "Bicycle Helmet", "Tent", "Backpack", "Water Bottle", "Running Shoes", "Gloves", "Jump Rope", "Resistance Band"],
    Books: ["Novel", "Cookbook", "Biography", "Self-Help Guide", "Atlas", "Textbook", "Journal", "Comic Book", "Dictionary", "Planner"],
    "Toys & Games": ["Board Game", "Action Figure", "Puzzle", "Building Blocks", "Doll", "RC Car", "Card Game", "Stuffed Animal", "Chess Set", "Nerf Gun"],
    "Health & Beauty": ["Moisturizer", "Shampoo", "Vitamin C Serum", "Face Mask", "Perfume", "Lip Balm", "Sunscreen", "Hair Dryer", "Electric Toothbrush", "Nail Kit"],
    Automotive: ["Car Charger", "Dash Cam", "Floor Mats", "Air Freshener", "Jump Starter", "Tire Gauge", "Steering Wheel Cover", "Seat Organizer", "LED Lights", "Phone Mount"],
    "Food & Grocery": ["Protein Bar", "Green Tea", "Olive Oil", "Pasta", "Dark Chocolate", "Granola", "Honey", "Coffee Beans", "Almond Butter", "Kombucha"],
    Jewelry: ["Necklace", "Bracelet", "Earrings", "Ring", "Watch", "Anklet", "Brooch", "Cufflinks", "Charm", "Pendant"],
};

function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomPrice() {
    return `${randomInt(1, 999)}.${randomItem(["00", "49", "95", "99"])}`;
}

function generateRow(index) {
    const category = CATEGORIES[index % CATEGORIES.length];
    const name = `${randomItem(ADJECTIVES)} ${randomItem(NOUNS[category])}`;
    return {
        name,
        description: "Automatically generated product for bulk insertion.",
        price: randomPrice(),
        category,
        imageUrl: `https://picsum.photos/seed/addmore${index + 1}/400/300`,
        createdAt: new Date(),
    };
}

async function clearData() {
    await db.execute(sql`TRUNCATE TABLE products RESTART IDENTITY CASCADE`);
    console.log("✅ Database cleared. IDs will restart from 1 on next insert.");
}

async function seedData() {
    const TOTAL_ROWS = 200_000;
    console.log("🌱 Seeding products via PostgreSQL generate_series()...");
    await clearData();

    const startTime = Date.now();

    await db.execute(sql`
        INSERT INTO products (name, description, price, category, image_url, created_at)
        SELECT
            -- Generate a randomized name from Adjectives and Nouns based on category
            (ARRAY[
                'Premium', 'Essential', 'Ultra', 'Classic', 'Modern', 'Vintage', 
                'Professional', 'Compact', 'Deluxe', 'Advanced', 'Lightweight', 
                'Heavy-Duty', 'Ergonomic', 'Portable', 'Smart', 'Wireless'
            ])[floor(random() * 16)::int + 1] || ' ' ||
            (CASE ((i - 1) % 10)
                WHEN 0 THEN (ARRAY['Headphones', 'Speaker', 'Charger', 'Keyboard', 'Monitor', 'Webcam', 'Tablet', 'Router', 'SSD Drive', 'USB Hub'])[floor(random() * 10)::int + 1]
                WHEN 1 THEN (ARRAY['Jacket', 'T-Shirt', 'Jeans', 'Sneakers', 'Hoodie', 'Dress', 'Shorts', 'Cap', 'Socks', 'Belt'])[floor(random() * 10)::int + 1]
                WHEN 2 THEN (ARRAY['Lamp', 'Vase', 'Cushion', 'Curtain', 'Plant Pot', 'Rug', 'Mirror', 'Clock', 'Shelf', 'Towel'])[floor(random() * 10)::int + 1]
                WHEN 3 THEN (ARRAY['Yoga Mat', 'Dumbbell', 'Bicycle Helmet', 'Tent', 'Backpack', 'Water Bottle', 'Running Shoes', 'Gloves', 'Jump Rope', 'Resistance Band'])[floor(random() * 10)::int + 1]
                WHEN 4 THEN (ARRAY['Novel', 'Cookbook', 'Biography', 'Self-Help Guide', 'Atlas', 'Textbook', 'Journal', 'Comic Book', 'Dictionary', 'Planner'])[floor(random() * 10)::int + 1]
                WHEN 5 THEN (ARRAY['Board Game', 'Action Figure', 'Puzzle', 'Building Blocks', 'Doll', 'RC Car', 'Card Game', 'Stuffed Animal', 'Chess Set', 'Nerf Gun'])[floor(random() * 10)::int + 1]
                WHEN 6 THEN (ARRAY['Moisturizer', 'Shampoo', 'Vitamin C Serum', 'Face Mask', 'Perfume', 'Lip Balm', 'Sunscreen', 'Hair Dryer', 'Electric Toothbrush', 'Nail Kit'])[floor(random() * 10)::int + 1]
                WHEN 7 THEN (ARRAY['Car Charger', 'Dash Cam', 'Floor Mats', 'Air Freshener', 'Jump Starter', 'Tire Gauge', 'Steering Wheel Cover', 'Seat Organizer', 'LED Lights', 'Phone Mount'])[floor(random() * 10)::int + 1]
                WHEN 8 THEN (ARRAY['Protein Bar', 'Green Tea', 'Olive Oil', 'Pasta', 'Dark Chocolate', 'Granola', 'Honey', 'Coffee Beans', 'Almond Butter', 'Kombucha'])[floor(random() * 10)::int + 1]
                ELSE (ARRAY['Necklace', 'Bracelet', 'Earrings', 'Ring', 'Watch', 'Anklet', 'Brooch', 'Cufflinks', 'Charm', 'Pendant'])[floor(random() * 10)::int + 1]
            END) AS name,
            'Automatically generated product for bulk insertion.' AS description,
            (floor(random() * 999 + 1)::text || '.' || (ARRAY['00', '49', '95', '99'])[floor(random() * 4)::int + 1])::numeric AS price,
            (ARRAY[
                'Electronics', 'Clothing', 'Home & Garden', 'Sports & Outdoors', 'Books', 
                'Toys & Games', 'Health & Beauty', 'Automotive', 'Food & Grocery', 'Jewelry'
            ])[((i - 1) % 10) + 1] AS category,
            'https://picsum.photos/seed/addmore' || i || '/400/300' AS image_url,
            -- Ensure distinct timestamps, descending relative to index to match newest-first order
            NOW() - (i || ' seconds')::interval AS created_at
        FROM generate_series(1, ${TOTAL_ROWS}) AS i;
    `);

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ Seed complete: ${TOTAL_ROWS.toLocaleString()} rows inserted in ${duration}s.`);
}

async function addMore(count = 50) {
    const safeCount = Math.min(Math.max(Number.isFinite(count) ? count : 50, 1), 500);
    const rows = Array.from({ length: safeCount }, (_, index) => generateRow(index));
    await db.insert(products).values(rows);
    console.log(`✅ Inserted ${safeCount} products.`);
}

async function main() {
    const [, , command, arg] = process.argv;
    switch (command) {
        case "clear":
            await clearData();
            break;
        case "seed":
            await seedData();
            break;
        case "addmore":
            await addMore(Number(arg ?? 50));
            break;
        default:
            console.log(`Usage: node src/scripts/db.js <clear|seed|addmore> [count]`);
            console.log(`Example: npm run db:addmore -- 100`);
            process.exit(1);
    }
}

main()
    .catch((error) => {
        console.error("Script failed:", error);
        process.exit(1);
    })
    .finally(() => pool.end());
