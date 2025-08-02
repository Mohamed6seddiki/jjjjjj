import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// حجز إعلان
export const bookAd = mutation({
  args: {
    adId: v.id("foodAds"),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User must be authenticated");
    }

    // التحقق من وجود الإعلان
    const ad = await ctx.db.get(args.adId);
    if (!ad) {
      throw new Error("Ad not found");
    }

    if (ad.status !== "available") {
      throw new Error("This ad is no longer available");
    }

    if (ad.publisherId === userId) {
      throw new Error("You cannot book your own ad");
    }

    // الحصول على معلومات المستخدم
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile) {
      throw new Error("User profile not found");
    }

    // إنشاء الحجز
    const bookingId = await ctx.db.insert("bookings", {
      adId: args.adId,
      bookerId: userId,
      bookerName: userProfile.fullName,
      bookerPhone: userProfile.phone,
      publisherId: ad.publisherId,
      status: "pending",
      notes: args.notes,
    });

    // تحديث حالة الإعلان
    await ctx.db.patch(args.adId, {
      status: "booked",
    });

    return bookingId;
  },
});

// الحصول على حجوزات المستخدم (كمشتري)
export const getUserBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_booker", (q) => q.eq("bookerId", userId))
      .order("desc")
      .collect();

    return await Promise.all(
      bookings.map(async (booking) => {
        const ad = await ctx.db.get(booking.adId);
        return {
          ...booking,
          ad: ad ? {
            ...ad,
            imageUrl: ad.imageId ? await ctx.storage.getUrl(ad.imageId) : null,
          } : null,
        };
      })
    );
  },
});

// الحصول على الحجوزات للناشر
export const getPublisherBookings = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_publisher", (q) => q.eq("publisherId", userId))
      .order("desc")
      .collect();

    return await Promise.all(
      bookings.map(async (booking) => {
        const ad = await ctx.db.get(booking.adId);
        return {
          ...booking,
          ad: ad ? {
            ...ad,
            imageUrl: ad.imageId ? await ctx.storage.getUrl(ad.imageId) : null,
          } : null,
        };
      })
    );
  },
});

// تحديث حالة الحجز
export const updateBookingStatus = mutation({
  args: {
    bookingId: v.id("bookings"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("User must be authenticated");
    }

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) {
      throw new Error("Booking not found");
    }

    // التحقق من الصلاحية (الناشر أو المشتري)
    if (booking.publisherId !== userId && booking.bookerId !== userId) {
      throw new Error("You don't have permission to update this booking");
    }

    await ctx.db.patch(args.bookingId, {
      status: args.status,
    });

    // تحديث حالة الإعلان حسب حالة الحجز
    if (args.status === "completed") {
      await ctx.db.patch(booking.adId, {
        status: "completed",
      });
    } else if (args.status === "cancelled") {
      await ctx.db.patch(booking.adId, {
        status: "available",
      });
    }
  },
});
