export const promotionService = {
  isWithinSchedule(item, now = new Date()) {
    if (!item || item.isActive === false) return false;
    const start = item.startDate ? new Date(item.startDate) : null;
    const end = item.endDate ? new Date(item.endDate) : null;
    if (start && !Number.isNaN(start.getTime()) && now < start) return false;
    if (end && !Number.isNaN(end.getTime()) && now > end) return false;
    return true;
  },

  getActiveBanners(banners = [], now = new Date()) {
    return [...banners]
      .filter((b) => this.isWithinSchedule(b, now))
      .sort((a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0));
  },

  getActiveFlashSale(promotions = [], now = new Date()) {
    return promotions.find((p) => p.type === 'flash_sale' && this.isWithinSchedule(p, now)) || null;
  },

  getActiveCampaigns(promotions = [], now = new Date()) {
    return promotions.filter((p) => this.isWithinSchedule(p, now));
  },
};
