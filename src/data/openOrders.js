// Dummy data until a real orders API exists. An MTO PO has one item; an MTS PO can have several.
export const openOrders = [
  { poId: 'PO-50001', type: 'MTO', items: [
    { sku: 'SKU-10001', quinceSku: 'W-SWT-001-BLK-M', productName: 'Cashmere Crewneck Sweater', quantity: 250, totalCost: 11250, exitFactoryDate: '2027-01-15' },
  ] },
  { poId: 'PO-50002', type: 'MTS', items: [
    { sku: 'SKU-10002', quinceSku: 'M-TEE-014-WHT-L', productName: 'Organic Cotton T-Shirt', quantity: 1200, totalCost: 7800, exitFactoryDate: '2027-01-22' },
    { sku: 'SKU-10007', quinceSku: 'M-TEE-014-BLK-M', productName: 'Organic Cotton T-Shirt', quantity: 800, totalCost: 5200, exitFactoryDate: '2027-01-22' },
    { sku: 'SKU-10008', quinceSku: 'M-TEE-014-NVY-S', productName: 'Organic Cotton T-Shirt', quantity: 500, totalCost: 3250, exitFactoryDate: '2027-01-29' },
  ] },
  { poId: 'PO-50003', type: 'MTS', items: [
    { sku: 'SKU-10003', quinceSku: 'W-DRS-007-NVY-S', productName: 'Washable Silk Slip Dress', quantity: 400, totalCost: 14400, exitFactoryDate: '2027-02-03' },
    { sku: 'SKU-10009', quinceSku: 'W-DRS-007-BLK-M', productName: 'Washable Silk Slip Dress', quantity: 350, totalCost: 12600, exitFactoryDate: '2027-02-03' },
  ] },
  { poId: 'PO-50004', type: 'MTO', items: [
    { sku: 'SKU-10004', quinceSku: 'H-SHT-021-SGE-Q', productName: 'European Linen Sheet Set', quantity: 180, totalCost: 12960, exitFactoryDate: '2027-02-10' },
  ] },
  { poId: 'PO-50005', type: 'MTS', items: [
    { sku: 'SKU-10005', quinceSku: 'M-PNT-009-KHK-32', productName: 'Stretch Chino Pant', quantity: 600, totalCost: 10200, exitFactoryDate: '2027-02-18' },
    { sku: 'SKU-10010', quinceSku: 'M-PNT-009-NVY-34', productName: 'Stretch Chino Pant', quantity: 450, totalCost: 7650, exitFactoryDate: '2027-02-25' },
  ] },
  { poId: 'PO-50006', type: 'MTO', items: [
    { sku: 'SKU-10006', quinceSku: 'A-BAG-003-TAN-OS', productName: 'Italian Leather Tote', quantity: 90, totalCost: 6750, exitFactoryDate: '2027-03-01' },
  ] },
]
