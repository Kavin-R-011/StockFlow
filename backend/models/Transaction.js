const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        type: {
            type: String,
            enum: ["IN", "OUT"],
            required: true
        },

        quantity: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "Quantity must be a whole number"
            }
        },

        previousStock: {
            type: Number,
            required: true,
            min: 0,
            validate: Number.isInteger
        },

        newStock: {
            type: Number,
            required: true,
            min: 0,
            validate: Number.isInteger
        },

        reason: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: false
        },
        collection: "transactions"
    }
);

// Indexes for efficient queries
transactionSchema.index({
    productId: 1,
    createdAt: -1
});

transactionSchema.index({ userId: 1 });

transactionSchema.index({ createdAt: -1 });

transactionSchema.index({
    type: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "Transaction",
    transactionSchema
);