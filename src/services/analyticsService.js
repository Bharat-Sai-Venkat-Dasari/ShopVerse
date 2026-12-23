import { ORDER_STATUSES } from '../constants/orderStatuses';

export const analyticsService = {
  filterByDateRange(items, range = 'all', customStart = '', customEnd = '', dateKey = 'createdAt') {
    if (range === 'all') return items;
    const now = new Date();
    let start = null;
    let end = null;

    if (range === 'today') {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    } else if (range === '7d') {
      start = new Date(now.getTime() - 7 * 86400000);
    } else if (range === '30d') {
      start = new Date(now.getTime() - 30 * 86400000);
    } else if (range === '90d') {
      start = new Date(now.getTime() - 90 * 86400000);
    } else if (range === 'custom') {
      if (customStart) start = new Date(customStart);
      if (customEnd) {
        end = new Date(customEnd);
        end.setHours(23, 59, 59, 999);
      }
    }

    return items.filter((item) => {
      const d = new Date(item[dateKey]);
      if (Number.isNaN(d.getTime())) return false;
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    });
  },

  computeDashboardMetrics({
    orders = [],
    products = [],
    users = [],
    categories = [],
    returns = [],
    refunds = [],
    supportTickets = [],
    range = 'all',
    customStart = '',
    customEnd = '',
  }) {
    const filteredOrders = this.filterByDateRange(orders, range, customStart, customEnd, 'createdAt');
    const customers = users.filter((u) => u.role === 'customer');

    const excludedRevenueStatuses = new Set([
      ORDER_STATUSES.CANCELLED,
      ORDER_STATUSES.REFUNDED,
      ORDER_STATUSES.RETURNED,
    ]);

    const revenueOrders = filteredOrders.filter((o) => !excludedRevenueStatuses.has(o.status));
    const totalRevenue = revenueOrders.reduce((sum, o) => sum + Number(o.pricing?.finalPayable || 0), 0);
    const totalOrders = filteredOrders.length;
    const averageOrderValue = revenueOrders.length > 0 ? Math.round(totalRevenue / revenueOrders.length) : 0;

    const pendingStatuses = new Set([
      ORDER_STATUSES.ORDER_PLACED,
      ORDER_STATUSES.CONFIRMED,
      ORDER_STATUSES.PACKED,
      ORDER_STATUSES.SHIPPED,
      ORDER_STATUSES.OUT_FOR_DELIVERY,
    ]);

    const pendingOrders = filteredOrders.filter((o) => pendingStatuses.has(o.status)).length;
    const deliveredOrders = filteredOrders.filter((o) => o.status === ORDER_STATUSES.DELIVERED).length;
    const cancelledOrders = filteredOrders.filter((o) => o.status === ORDER_STATUSES.CANCELLED).length;

    const openReturns = returns.filter((r) => r.status === 'Pending' || r.status === 'Approved').length;
    const completedRefunds = refunds.filter((r) => r.status === 'Completed');
    const totalRefundAmount = completedRefunds.reduce((sum, r) => sum + Number(r.amount || 0), 0);

    const activeProducts = products.filter((p) => p.isActive !== false);
    const lowStockProducts = activeProducts.filter(
      (p) => p.stock > 0 && p.stock <= (p.lowStockThreshold || 5)
    );
    const outOfStockProducts = activeProducts.filter((p) => p.stock <= 0);

    // Revenue & Orders over time (grouped by day)
    const dailyMap = new Map();
    filteredOrders.forEach((o) => {
      const day = String(o.createdAt || '').slice(0, 10);
      if (!day) return;
      const cur = dailyMap.get(day) || { date: day, revenue: 0, orders: 0 };
      cur.orders += 1;
      if (!excludedRevenueStatuses.has(o.status)) {
        cur.revenue += Number(o.pricing?.finalPayable || 0);
      }
      dailyMap.set(day, cur);
    });
    const revenueOverTime = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));

    // Sales & Revenue by Category
    const catNameMap = new Map(categories.map((c) => [c.id, c.name]));
    const catSalesMap = new Map();
    revenueOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const catName = catNameMap.get(item.categoryId) || 'Other';
        const cur = catSalesMap.get(catName) || { category: catName, units: 0, revenue: 0 };
        cur.units += Number(item.quantity || 0);
        cur.revenue += Number(item.lineTotal || item.unitPrice * item.quantity || 0);
        catSalesMap.set(catName, cur);
      });
    });
    const salesByCategory = Array.from(catSalesMap.values()).sort((a, b) => b.revenue - a.revenue);

    // Order Status Distribution
    const statusMap = new Map();
    filteredOrders.forEach((o) => {
      statusMap.set(o.status, (statusMap.get(o.status) || 0) + 1);
    });
    const orderStatusDistribution = Array.from(statusMap.entries()).map(([status, count]) => ({
      status,
      count,
    }));

    // Top Selling Products
    const prodSalesMap = new Map();
    revenueOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const cur = prodSalesMap.get(item.productId) || {
          productId: item.productId,
          name: item.name,
          thumbnail: item.thumbnail,
          units: 0,
          revenue: 0,
        };
        cur.units += Number(item.quantity || 0);
        cur.revenue += Number(item.lineTotal || item.unitPrice * item.quantity || 0);
        prodSalesMap.set(item.productId, cur);
      });
    });
    const topSellingProducts = Array.from(prodSalesMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    // Payment Method Distribution
    const payMap = new Map();
    filteredOrders.forEach((o) => {
      const m = (o.payment?.method || 'cod').toUpperCase();
      payMap.set(m, (payMap.get(m) || 0) + 1);
    });
    const paymentDistribution = Array.from(payMap.entries()).map(([method, count]) => ({
      method,
      count,
    }));

    // Customer Registrations over time
    const regMap = new Map();
    customers.forEach((c) => {
      const month = String(c.createdAt || '').slice(0, 7);
      if (!month) return;
      regMap.set(month, (regMap.get(month) || 0) + 1);
    });
    const customerRegistrations = Array.from(regMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, count]) => ({ month, count }));

    // Inventory Distribution by Category
    const invCatMap = new Map();
    activeProducts.forEach((p) => {
      const catName = catNameMap.get(p.categoryId) || 'Other';
      const cur = invCatMap.get(catName) || { category: catName, stock: 0, products: 0 };
      cur.stock += Number(p.stock || 0);
      cur.products += 1;
      invCatMap.set(catName, cur);
    });
    const inventoryDistribution = Array.from(invCatMap.values())
      .sort((a, b) => b.stock - a.stock)
      .slice(0, 10);

    return {
      kpis: {
        totalRevenue,
        totalOrders,
        totalCustomers: customers.length,
        totalProducts: activeProducts.length,
        averageOrderValue,
        pendingOrders,
        deliveredOrders,
        cancelledOrders,
        returnRequests: openReturns,
        refundAmount: totalRefundAmount,
        lowStockCount: lowStockProducts.length,
        outOfStockCount: outOfStockProducts.length,
        openTicketsCount: supportTickets.filter((t) => t.status !== 'Closed' && t.status !== 'Resolved').length,
      },
      revenueOverTime,
      salesByCategory,
      orderStatusDistribution,
      topSellingProducts,
      paymentDistribution,
      customerRegistrations,
      inventoryDistribution,
      lowStockProducts: lowStockProducts.slice(0, 8),
      outOfStockProducts: outOfStockProducts.slice(0, 8),
      recentOrders: [...filteredOrders]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 8),
    };
  },
};
