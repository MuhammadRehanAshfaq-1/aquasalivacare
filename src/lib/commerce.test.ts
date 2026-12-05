import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addStock,
  buildCustomerDashboardExport,
  buildMasterOperationsReport,
  calculateCartSummary,
  calculateSlaDeadline,
  deductStock,
  findConsolidatableOrder,
  formatCustomerExportCsv,
  formatCustomerRecordsCsv,
  formatMasterReportText,
  formatSlaRemaining,
  generateSalesReport,
  getLowStockAlerts,
  mergeOrderItems,
  normalizeClientIp,
  SLA_LABELS,
  upsertCustomerRecord,
  validatePaymentInput,
  type CustomerRecordEntry,
  type Order,
  type OrderItem,
  type PaymentTransaction,
  type Product,
  type Ticket,
  type UserProfile,
} from './commerce';

test('calculateCartSummary applies shipping below threshold and free shipping above $45', () => {
  const below = calculateCartSummary([{ price: 28, quantity: 1 }]);
  assert.equal(below.itemCount, 1);
  assert.equal(below.subtotal, 28);
  assert.equal(below.shippingFee, 6.5);
  assert.equal(below.tax, 2.24);
  assert.equal(below.total, 36.74);
  assert.equal(below.amountToFreeShipping, 17);

  const free = calculateCartSummary([{ price: 28, quantity: 2 }]);
  assert.equal(free.itemCount, 2);
  assert.equal(free.subtotal, 56);
  assert.equal(free.shippingFee, 0);
  assert.equal(free.tax, 4.48);
  assert.equal(free.total, 60.48);
  assert.equal(free.amountToFreeShipping, 0);
});

test('inventory addStock, deductStock, and getLowStockAlerts enforce margin threshold', () => {
  assert.equal(addStock(12, 8), 20);
  assert.equal(deductStock(12, 5), 7);
  assert.throws(() => deductStock(3, 5), /Insufficient stock/);
  assert.throws(() => addStock(10, 0), /positive integer/);
  assert.throws(() => deductStock(10, -2), /positive integer/);

  const catalog: Product[] = [
    {
      id: 'prod-aquasaliva-flagship',
      sku: 'AQS-FLAG-500',
      name: 'AquaSalivacare All-Rounder Oral Rinse',
      subtitle: 'Flagship',
      category: 'Daily Rinse',
      volume: '500 ml',
      price: 28,
      stock: 6,
      image: '',
      keyActives: [],
      description: '',
      clinicalNote: '',
    },
  ];
  assert.equal(getLowStockAlerts(catalog, 5).length, 0);
  const alerts = getLowStockAlerts(catalog, 10);
  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].severity, 'LOW_STOCK');
  assert.equal(alerts[0].sku, 'AQS-FLAG-500');
});

test('validatePaymentInput verifies CARD, COD, and CLINIC_INVOICE payloads', () => {
  const badCard = validatePaymentInput({
    method: 'CARD',
    cardNumber: '4242',
    cardExpiry: '12/28',
    cardCvc: '123',
  });
  assert.equal(badCard.valid, false);

  const okCard = validatePaymentInput({
    method: 'CARD',
    cardNumber: '4242 4242 4242 4242',
    cardExpiry: '08/29',
    cardCvc: '442',
  });
  assert.equal(okCard.valid, true);
  assert.equal(okCard.cardLast4, '4242');
  assert.equal(okCard.cardBrand, 'Visa');

  const okCod = validatePaymentInput({ method: 'COD' });
  assert.equal(okCod.valid, true);

  const badClinic = validatePaymentInput({ method: 'CLINIC_INVOICE', invoiceEntity: 'AB' });
  assert.equal(badClinic.valid, false);

  const okClinic = validatePaymentInput({
    method: 'CLINIC_INVOICE',
    invoiceEntity: 'Pacific Dental Group',
  });
  assert.equal(okClinic.valid, true);
});

test('ticket SLA targets map correctly and calculate deadlines', () => {
  assert.equal(SLA_LABELS.LOW, '72h');
  assert.equal(SLA_LABELS.MEDIUM, '24h');
  assert.equal(SLA_LABELS.HIGH, '8h');
  assert.equal(SLA_LABELS.CRITICAL, '1h');

  const created = '2026-11-22T10:00:00.000Z';
  const criticalDeadline = calculateSlaDeadline(created, 'CRITICAL');
  assert.equal(criticalDeadline, '2026-11-22T11:00:00.000Z');

  const remaining = formatSlaRemaining(criticalDeadline, new Date('2026-11-22T10:30:00.000Z').getTime());
  assert.equal(remaining.breached, false);
  assert.equal(remaining.label, '30m remaining');

  const overdue = formatSlaRemaining(criticalDeadline, new Date('2026-11-22T12:15:00.000Z').getTime());
  assert.equal(overdue.breached, true);
  assert.equal(overdue.label, '1h 15m overdue');
});

test('generateSalesReport, buildCustomerDashboardExport, customer archiving, and master operations report work seamlessly', () => {
  const users: UserProfile[] = [
    { id: 1, name: 'Claire', email: 'c@test.com', role: 'customer', emailAlerts: true, createdAt: '2026-11-01T00:00:00.000Z' },
    { id: 3, name: 'MUHAMMAD REHAN ASHFAQ', email: 'ops@aquasalivacare.com', role: 'admin', emailAlerts: true, createdAt: '2026-11-01T00:00:00.000Z' },
  ];
  const products: Product[] = [
    {
      id: 'prod-aquasaliva-flagship',
      sku: 'AQS-FLAG-500',
      name: 'AquaSalivacare All-Rounder Oral Rinse',
      subtitle: 'Flagship',
      category: 'Daily Rinse',
      volume: '500 ml',
      price: 28,
      stock: 5,
      image: '',
      keyActives: [],
      description: '',
      clinicalNote: '',
    },
  ];
  const orders: Order[] = [
    {
      id: 'ORD-1001',
      userId: 1,
      customerName: 'Claire',
      customerEmail: 'c@test.com',
      items: [{ productId: 'prod-aquasaliva-flagship', sku: 'AQS-FLAG-500', name: 'AquaSalivacare All-Rounder Oral Rinse', price: 28, quantity: 2, category: 'Daily Rinse' }],
      subtotal: 56,
      shippingFee: 0,
      tax: 4.48,
      total: 60.48,
      status: 'DELIVERED',
      paymentId: 'PAY-9001',
      paymentStatus: 'CAPTURED',
      shipping: { fullName: 'Claire', email: 'c@test.com', phone: '555', address: '12 Oak', city: 'SF', postalCode: '94102', paymentMethod: 'CARD' },
      createdAt: '2026-11-20T00:00:00.000Z',
      updatedAt: '2026-11-20T00:00:00.000Z',
    },
    {
      id: 'ORD-1002',
      userId: 1,
      customerName: 'Claire',
      customerEmail: 'c@test.com',
      items: [{ productId: 'prod-aquasaliva-flagship', sku: 'AQS-FLAG-500', name: 'AquaSalivacare All-Rounder Oral Rinse', price: 28, quantity: 1, category: 'Daily Rinse' }],
      subtotal: 28,
      shippingFee: 6.5,
      tax: 2.24,
      total: 36.74,
      status: 'CANCELLED',
      shipping: { fullName: 'Claire', email: 'c@test.com', phone: '555', address: '12 Oak', city: 'SF', postalCode: '94102', paymentMethod: 'COD' },
      createdAt: '2026-11-21T00:00:00.000Z',
      updatedAt: '2026-11-21T00:00:00.000Z',
    },
  ];
  const tickets: Ticket[] = [
    {
      id: 'TKT-101',
      userId: 1,
      customerName: 'Claire',
      customerEmail: 'c@test.com',
      category: 'Order Issue',
      subject: 'Seal question',
      description: 'Checking batch seal',
      priority: 'HIGH',
      status: 'OPEN',
      slaTargetLabel: '8h',
      slaDeadline: '2026-11-22T18:00:00.000Z',
      evidenceIds: [],
      replies: [],
      createdAt: '2026-11-22T10:00:00.000Z',
      updatedAt: '2026-11-22T10:00:00.000Z',
    },
  ];
  const payments: PaymentTransaction[] = [
    {
      id: 'PAY-9001',
      orderId: 'ORD-1001',
      userId: 1,
      customerEmail: 'c@test.com',
      method: 'CARD',
      amount: 60.48,
      currency: 'USD',
      status: 'CAPTURED',
      cardBrand: 'Visa',
      cardLast4: '4242',
      gatewayRef: 'GW-2041-V4242',
      createdAt: '2026-11-20T00:00:00.000Z',
    },
  ];

  const report = generateSalesReport({ orders, users, tickets, products, lowStockMargin: 10 });
  assert.equal(report.revenue, 60.48);
  assert.equal(report.ordersCount, 2);
  assert.equal(report.customersCount, 1);
  assert.equal(report.openTicketsCount, 1);
  assert.equal(report.lowStockCount, 1);
  assert.equal(report.ordersByStatus.DELIVERED, 1);
  assert.equal(report.ordersByStatus.CANCELLED, 1);
  assert.equal(report.revenueByCategory[0].category, 'Daily Rinse');
  assert.equal(report.revenueByCategory[0].units, 2);

  const exportDoc = buildCustomerDashboardExport({
    user: users[0],
    orders,
    payments,
    tickets,
    notifications: [],
  });
  assert.equal(exportDoc.brand, 'AquaSalivacare');
  assert.equal(exportDoc.summary.totalOrders, 2);
  assert.equal(exportDoc.summary.totalSpent, 60.48);
  assert.equal(exportDoc.summary.openTickets, 1);

  const csv = formatCustomerExportCsv(exportDoc);
  assert.ok(csv.includes('ORD-1001'));
  assert.ok(csv.includes('PAY-9001'));
  assert.ok(csv.includes('TKT-101'));

  let archivedRecords: CustomerRecordEntry[] = [];
  archivedRecords = upsertCustomerRecord(archivedRecords, orders[0], '2026-12-01T10:00:00.000Z');
  assert.equal(archivedRecords.length, 1);
  assert.equal(archivedRecords[0].customerName, 'Claire');
  assert.equal(archivedRecords[0].totalOrdersCount, 1);
  assert.equal(archivedRecords[0].totalSpent, 60.48);

  const archiveCsv = formatCustomerRecordsCsv(archivedRecords);
  assert.ok(archiveCsv.includes('ORD-1001'));
  assert.ok(archiveCsv.includes('c@test.com'));

  const master = buildMasterOperationsReport({
    adminName: 'MUHAMMAD REHAN ASHFAQ',
    lowStockMargin: 10,
    autoArchiveCustomers: true,
    activeOrders: [],
    archivedOrders: orders,
    customerRecords: archivedRecords,
    payments,
    tickets,
    products,
  });
  assert.equal(master.adminName, 'MUHAMMAD REHAN ASHFAQ');
  assert.equal(master.summary.complaintsCount, 1);
  assert.equal(master.summary.archivedOrdersCount, 2);
  assert.equal(master.summary.paymentsCount, 1);
  assert.equal(master.summary.lowStockAlertsCount, 1);

  const masterText = formatMasterReportText(master);
  assert.ok(masterText.includes('AQUASALIVACARE'));
  assert.ok(masterText.includes('MUHAMMAD REHAN ASHFAQ'));
  assert.ok(masterText.includes('TKT-101'));
  assert.ok(masterText.includes('ALERT: BELOW MARGIN'));
});

test('normalizeClientIp handles IPv4-mapped IPv6, loopback, and proxy chains', () => {
  assert.equal(normalizeClientIp('::ffff:192.168.1.42'), '192.168.1.42');
  assert.equal(normalizeClientIp('::1'), '127.0.0.1');
  assert.equal(normalizeClientIp('203.0.113.9, 10.0.0.1'), '203.0.113.9');
  assert.equal(normalizeClientIp(['::ffff:10.1.2.3']), '10.1.2.3');
  assert.equal(normalizeClientIp(undefined), 'unknown');
});

test('mergeOrderItems combines matching SKUs and appends distinct SKUs into one order', () => {
  const initial: OrderItem[] = [
    {
      productId: 'prod-aquasaliva-flagship',
      sku: 'AQS-FLAG-500',
      name: 'AquaSalivacare All-Rounder Oral Rinse',
      price: 28,
      quantity: 1,
      category: 'Daily Rinse',
    },
  ];
  const secondOrderItems: OrderItem[] = [
    {
      productId: 'prod-aquasaliva-flagship',
      sku: 'AQS-FLAG-500',
      name: 'AquaSalivacare All-Rounder Oral Rinse',
      price: 28,
      quantity: 1,
      category: 'Daily Rinse',
    },
    {
      productId: 'p2',
      sku: 'AQS-TRVL-250',
      name: 'AquaSalivacare Travel Rinse',
      price: 18,
      quantity: 2,
      category: 'Travel & Refill',
    },
  ];

  const merged = mergeOrderItems(initial, secondOrderItems);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].quantity, 2);
  assert.equal(merged[1].quantity, 2);

  const summary = calculateCartSummary(merged);
  assert.equal(summary.subtotal, 92);
  assert.equal(summary.shippingFee, 0);
});

test('findConsolidatableOrder only matches active orders from the same IP within window', () => {
  const nowMs = new Date('2026-11-26T12:00:00.000Z').getTime();
  const baseShipping = {
    fullName: 'Claire',
    email: 'c@test.com',
    phone: '555',
    address: '12 Oak',
    city: 'SF',
    postalCode: '94102',
    paymentMethod: 'CARD' as const,
  };

  const orders: Order[] = [
    {
      id: 'ORD-SHIPPED',
      userId: 1,
      customerName: 'Claire',
      customerEmail: 'c@test.com',
      items: [],
      subtotal: 28,
      shippingFee: 6.5,
      tax: 2.24,
      total: 36.74,
      status: 'SHIPPED',
      clientIp: '198.51.100.10',
      shipping: baseShipping,
      createdAt: '2026-11-26T11:55:00.000Z',
      updatedAt: '2026-11-26T11:55:00.000Z',
    },
    {
      id: 'ORD-ACTIVE',
      userId: 1,
      customerName: 'Claire',
      customerEmail: 'c@test.com',
      items: [],
      subtotal: 28,
      shippingFee: 6.5,
      tax: 2.24,
      total: 36.74,
      status: 'PROCESSING',
      clientIp: '::ffff:198.51.100.10',
      shipping: baseShipping,
      createdAt: '2026-11-26T11:40:00.000Z',
      updatedAt: '2026-11-26T11:40:00.000Z',
    },
  ];

  const matched = findConsolidatableOrder(orders, '198.51.100.10', nowMs);
  assert.equal(matched?.id, 'ORD-ACTIVE');
  assert.equal(findConsolidatableOrder(orders, '203.0.113.77', nowMs), undefined);
  assert.equal(findConsolidatableOrder(orders, '198.51.100.10', nowMs + 2 * 60 * 60 * 1000), undefined);
  assert.equal(findConsolidatableOrder(orders, 'unknown', nowMs), undefined);
});
