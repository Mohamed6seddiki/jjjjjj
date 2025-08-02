import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // جدول المستخدمين مع معلومات إضافية
  userProfiles: defineTable({
    userId: v.id("users"),
    fullName: v.string(),
    phone: v.optional(v.string()),
    category: v.union(
      v.literal("Farmer"),
      v.literal("Restaurant"), 
      v.literal("Household"),
      v.literal("University Restaurant"),
      v.literal("Biogas Plant")
    ),
    location: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  // جدول الإعلانات
  foodAds: defineTable({
    title: v.string(),
    description: v.string(),
    location: v.string(),
    imageId: v.optional(v.id("_storage")),
    publisherId: v.id("users"),
    publisherName: v.string(),
    publisherCategory: v.string(),
    status: v.union(
      v.literal("available"),
      v.literal("booked"), 
      v.literal("completed")
    ),
    quantity: v.optional(v.string()),
    expiryDate: v.optional(v.string()),
  })
    .index("by_publisher", ["publisherId"])
    .index("by_status", ["status"])
    .index("by_location", ["location"])
    .searchIndex("search_ads", {
      searchField: "description",
      filterFields: ["location", "status"]
    }),

  // جدول الحجوزات
  bookings: defineTable({
    adId: v.id("foodAds"),
    bookerId: v.id("users"),
    bookerName: v.string(),
    bookerPhone: v.optional(v.string()),
    publisherId: v.id("users"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    notes: v.optional(v.string()),
  })
    .index("by_ad", ["adId"])
    .index("by_booker", ["bookerId"])
    .index("by_publisher", ["publisherId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
