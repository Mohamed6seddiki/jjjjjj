import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// إنشاء إعلان جديد
export const createFoodAd = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    location: v.string(),
    imageId: v.optional(v.id("_storage")),
    quantity: v.optional(v.string()),
    expiryDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User must be authenticated");
    }

    // الحصول على معلومات المستخدم
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile) {
      throw new Error("User profile not found. Please complete your profile first.");
    }

    return await ctx.db.insert("foodAds", {
      title: args.title,
      description: args.description,
      location: args.location,
      imageId: args.imageId,
      publisherId: userId,
      publisherName: userProfile.fullName,
      publisherCategory: userProfile.category,
      status: "available",
      quantity: args.quantity,
      expiryDate: args.expiryDate,
    });
  },
});

// الحصول على جميع الإعلانات المتاحة
export const getAvailableAds = query({
  args: {
    location: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("foodAds").withIndex("by_status", (q) => 
      q.eq("status", "available")
    );

    const ads = await query.order("desc").take(args.limit || 20);

    // إضافة URL للصور
    return await Promise.all(
      ads.map(async (ad) => ({
        ...ad,
        imageUrl: ad.imageId ? await ctx.storage.getUrl(ad.imageId) : null,
      }))
    );
  },
});

// البحث في الإعلانات
export const searchAds = query({
  args: {
    searchTerm: v.string(),
    location: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("foodAds").withSearchIndex("search_ads", (q) => {
      let searchQuery = q.search("description", args.searchTerm);
      if (args.location) {
        searchQuery = searchQuery.eq("location", args.location);
      }
      return searchQuery;
    });

    const ads = await query.take(20);

    return await Promise.all(
      ads.map(async (ad) => ({
        ...ad,
        imageUrl: ad.imageId ? await ctx.storage.getUrl(ad.imageId) : null,
      }))
    );
  },
});

// الحصول على إعلانات المستخدم
export const getUserAds = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const ads = await ctx.db
      .query("foodAds")
      .withIndex("by_publisher", (q) => q.eq("publisherId", userId))
      .order("desc")
      .collect();

    return await Promise.all(
      ads.map(async (ad) => ({
        ...ad,
        imageUrl: ad.imageId ? await ctx.storage.getUrl(ad.imageId) : null,
      }))
    );
  },
});

// تحديث حالة الإعلان
export const updateAdStatus = mutation({
  args: {
    adId: v.id("foodAds"),
    status: v.union(
      v.literal("available"),
      v.literal("booked"), 
      v.literal("completed")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User must be authenticated");
    }

    const ad = await ctx.db.get(args.adId);
    if (!ad) {
      throw new Error("Ad not found");
    }

    if (ad.publisherId !== userId) {
      throw new Error("You can only update your own ads");
    }

    await ctx.db.patch(args.adId, {
      status: args.status,
    });
  },
});

// حذف إعلان
export const deleteAd = mutation({
  args: { adId: v.id("foodAds") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User must be authenticated");
    }

    const ad = await ctx.db.get(args.adId);
    if (!ad) {
      throw new Error("Ad not found");
    }

    if (ad.publisherId !== userId) {
      throw new Error("You can only delete your own ads");
    }

    await ctx.db.delete(args.adId);
  },
});

// إنشاء URL لرفع الصورة
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});
