const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        sku: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        costPrice: {
            type: Number,
            required: true,
            min: 0
        },

        sellingPrice: {
            type: Number,
            required: true,
            min: 0
        },

        quantity: {
            type: Number,
            default: 0,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "Quantity must be a whole number"
            }
        },

        minStockLevel: {
            type: Number,
            required: true,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "Minimum stock must be a whole number"
            }
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true,
        collection: "products",
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

// Calculate stock status dynamically
productSchema.virtual("stockStatus").get(function () {

    if (this.quantity === 0) {
        return "OUT_OF_STOCK";
    }

    if (this.quantity <= this.minStockLevel) {
        return "LOW_STOCK";
    }

    return "IN_STOCK";
});

// Calculate inventory value
productSchema.virtual("inventoryValue").get(function () {
    return this.quantity * this.costPrice;
});

productSchema.index({ category: 1 });

module.exports = mongoose.model("Product", productSchema);