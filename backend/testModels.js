require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");

const User = require("./models/User");
const Product = require("./models/Product");
const Transaction = require("./models/Transaction");

const testModels = async () => {

    try {

        await connectDB();

        const users = await User.find();

        const products = await Product.find();

        const transactions = await Transaction.find()
            .populate("productId", "name sku")
            .populate("userId", "name email");

        console.log("\n--- USERS ---");
        console.log("Total Users:", users.length);

        console.log("\n--- PRODUCTS ---");
        console.log("Total Products:", products.length);

        console.log("\n--- TRANSACTIONS ---");
        console.log(
            "Total Transactions:",
            transactions.length
        );

        console.log("\n--- PRODUCT SAMPLE ---");
        console.log(products[0]?.toJSON());

        console.log("\n--- TRANSACTION SAMPLE ---");
        console.log(transactions[0]?.toJSON());

        const invalidReferences = transactions.filter(
            t => !t.productId || !t.userId
        );

        console.log(
            "\nInvalid References:",
            invalidReferences.length
        );

        console.log("\nModel queries completed!");

    } catch (error) {

        console.error("Test failed:", error.message);
        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();

    }
};

testModels();