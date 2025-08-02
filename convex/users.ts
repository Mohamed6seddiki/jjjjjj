import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// إنشاء أو تحديث ملف المستخدم
export const createOrUpdateProfile = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User must be authenticated");
    }

    // البحث عن ملف موجود
    const existingProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existingProfile) {
      // تحديث الملف الموجود
      await ctx.db.patch(existingProfile._id, {
        fullName: args.fullName,
        phone: args.phone,
        category: args.category,
        location: args.location,
      });
      return existingProfile._id;
    } else {
      // إنشاء ملف جديد
      return await ctx.db.insert("userProfiles", {
        userId,
        fullName: args.fullName,
        phone: args.phone,
        category: args.category,
        location: args.location,
      });
    }
  },
});

// الحصول على ملف المستخدم الحالي
export const getCurrentUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const user = await ctx.db.get(userId);
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return {
      user,
      profile,
    };
  },
});

// الحصول على ملف مستخدم بواسطة ID
export const getUserProfile = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    return {
      user,
      profile,
    };
  },
});
