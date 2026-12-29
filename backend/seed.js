// Usage: npm run seed            (add sample data; existing dishes/coupons are left alone)
//        npm run seed -- --update-prices   (also reset sample dishes & coupons to the rupee values below)
// Loads the sample menu (images from the frontend assets folder) and demo promo codes.
// If ADMIN_EMAIL and ADMIN_PASSWORD are set, also creates (or promotes) that admin account.
// Re-running is safe: existing dishes (matched by name) and coupons (by code) are left alone.
import "dotenv/config";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import foodModel from "./models/foodModel.js";
import couponModel from "./models/couponModel.js";
import userModel from "./models/userModel.js";

const ASSETS = path.resolve("../frontend/src/assets/frontend_assets");

// [name, image, price (₹), category, isVeg, isBestseller, description]
const MENU = [
  ["Greek Salad", "food_1", 249, "Salad", true, true, "Crisp cucumbers, tomatoes, olives and feta tossed in oregano olive oil."],
  ["Veg Salad", "food_2", 199, "Salad", true, false, "Garden-fresh greens and seasonal vegetables with a zesty lemon dressing."],
  ["Clover Salad", "food_3", 229, "Salad", true, false, "Sprouts, microgreens and toasted seeds with honey-mustard vinaigrette."],
  ["Chicken Salad", "food_4", 299, "Salad", false, true, "Grilled chicken breast over romaine with parmesan and creamy dressing."],
  ["Lasagna Rolls", "food_5", 189, "Rolls", false, false, "Pasta sheets rolled with ricotta and marinara, baked until bubbling."],
  ["Peri Peri Rolls", "food_6", 169, "Rolls", false, true, "Spicy peri peri chicken wrapped with crunchy slaw in a soft flatbread."],
  ["Chicken Rolls", "food_7", 199, "Rolls", false, false, "Tandoori-spiced chicken, onions and mint chutney in a flaky paratha."],
  ["Veg Rolls", "food_8", 149, "Rolls", true, false, "Paneer tikka, peppers and onions wrapped with tangy green chutney."],
  ["Ripple Ice Cream", "food_9", 129, "Deserts", true, false, "Vanilla ice cream swirled with ribbons of rich chocolate fudge."],
  ["Fruit Ice Cream", "food_10", 159, "Deserts", true, true, "Creamy scoops loaded with fresh berries, mango and kiwi."],
  ["Jar Ice Cream", "food_11", 99, "Deserts", true, false, "Layers of ice cream, cookie crumble and caramel served in a jar."],
  ["Vanilla Ice Cream", "food_12", 89, "Deserts", true, false, "Classic Madagascar vanilla bean ice cream, simple and smooth."],
  ["Chicken Sandwich", "food_13", 179, "Sandwich", false, true, "Crispy chicken, lettuce, pickles and house mayo on a toasted bun."],
  ["Vegan Sandwich", "food_14", 159, "Sandwich", true, false, "Hummus, roasted veggies and avocado on multigrain bread."],
  ["Grilled Sandwich", "food_15", 139, "Sandwich", true, false, "Golden grilled sandwich with melted cheese, tomato and herbs."],
  ["Bread Sandwich", "food_16", 119, "Sandwich", false, false, "Stacked deli sandwich with smoked turkey, cheddar and greens."],
  ["Cup Cake", "food_17", 79, "Cake", true, false, "Fluffy cupcakes topped with whipped buttercream frosting."],
  ["Vegan Cake", "food_18", 349, "Cake", true, false, "Moist chocolate cake made without dairy or eggs."],
  ["Butterscotch Cake", "food_19", 399, "Cake", true, true, "Soft sponge layered with butterscotch cream and caramel crunch."],
  ["Sliced Cake", "food_20", 129, "Cake", true, false, "A generous slice of our baker's daily special cake."],
  ["Garlic Mushroom", "food_21", 219, "Pure Veg", true, false, "Button mushrooms sautéed in garlic butter and fresh parsley."],
  ["Fried Cauliflower", "food_22", 199, "Pure Veg", true, true, "Crispy spiced cauliflower florets with a tangy dipping sauce."],
  ["Mix Veg Pulao", "food_23", 179, "Pure Veg", true, false, "Fragrant basmati rice cooked with vegetables and whole spices."],
  ["Rice Zucchini", "food_24", 209, "Pure Veg", true, false, "Herbed rice with grilled zucchini and a squeeze of lemon."],
  ["Cheese Pasta", "food_25", 249, "Pasta", true, false, "Penne in a velvety three-cheese sauce, baked with a golden crust."],
  ["Tomato Pasta", "food_26", 229, "Pasta", true, false, "Spaghetti in slow-cooked San Marzano tomato and basil sauce."],
  ["Creamy Pasta", "food_27", 269, "Pasta", true, true, "Fettuccine Alfredo with garlic, cream and parmesan."],
  ["Chicken Pasta", "food_28", 299, "Pasta", false, false, "Grilled chicken and penne tossed in a creamy pesto sauce."],
  ["Butter Noodles", "food_29", 189, "Noodles", true, false, "Silky noodles tossed in brown butter, garlic and herbs."],
  ["Veg Noodles", "food_30", 169, "Noodles", true, true, "Wok-tossed hakka noodles with crunchy vegetables and soy."],
  ["Somen Noodles", "food_31", 239, "Noodles", true, false, "Chilled Japanese somen with dipping broth and scallions."],
  ["Cooked Noodles", "food_32", 199, "Noodles", false, false, "Stir-fried egg noodles with chicken and chilli garlic sauce."],
];

const COUPONS = [
  { code: "WELCOME10", description: "10% off your order (up to ₹100)", discountType: "percent", value: 10, maxDiscount: 100 },
  { code: "FLAT50", description: "₹50 off orders above ₹299", discountType: "flat", value: 50, minOrder: 299 },
  { code: "FEAST20", description: "20% off orders above ₹999 (up to ₹200)", discountType: "percent", value: 20, minOrder: 999, maxDiscount: 200 },
];

const UPDATE_PRICES = process.argv.includes("--update-prices");

await mongoose.connect(process.env.MONGO_URL);
fs.mkdirSync("uploads", { recursive: true });

let added = 0;
let repriced = 0;
for (const [name, img, price, category, isVeg, isBestseller, description] of MENU) {
  if (await foodModel.exists({ name })) {
    if (UPDATE_PRICES) {
      const r = await foodModel.updateOne({ name }, { $set: { price } });
      repriced += r.modifiedCount;
    }
    continue;
  }
  const filename = `seed_${img}.png`;
  fs.copyFileSync(path.join(ASSETS, `${img}.png`), path.join("uploads", filename));
  await foodModel.create({ name, image: filename, price, category, isVeg, isBestseller, description });
  added++;
}
console.log(`Menu: ${added} dishes added (${MENU.length - added} already present)`);
if (UPDATE_PRICES) console.log(`Menu: ${repriced} existing dishes re-priced in ₹`);

for (const c of COUPONS) {
  await couponModel.updateOne({ code: c.code }, UPDATE_PRICES ? { $set: c } : { $setOnInsert: c }, { upsert: true });
}
console.log(`Coupons ready: ${COUPONS.map((c) => c.code).join(", ")}`);

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (ADMIN_EMAIL && ADMIN_PASSWORD) {
  const email = ADMIN_EMAIL.toLowerCase();
  const existing = await userModel.findOne({ email });
  if (existing) {
    existing.role = "admin";
    await existing.save();
    console.log(`Admin: promoted ${email}`);
  } else {
    const hash = await bcrypt.hash(ADMIN_PASSWORD, await bcrypt.genSalt(Number(process.env.SALT) || 10));
    await userModel.create({ name: "Admin", email, password: hash, role: "admin" });
    console.log(`Admin: created ${email}`);
  }
}

await mongoose.disconnect();
