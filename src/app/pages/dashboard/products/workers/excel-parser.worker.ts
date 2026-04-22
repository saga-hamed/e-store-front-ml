/// <reference lib="webworker" />
import * as XLSX from 'xlsx';

addEventListener('message', ({ data }) => {
  const { buffer } = data;
  try {
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    
    const rows = XLSX.utils.sheet_to_json(worksheet);
    const result = groupAndValidate(rows);
    
    postMessage({ success: true, data: result });
  } catch (error: any) {
    postMessage({ success: false, error: error.message });
  }
});

function groupAndValidate(rows: any[]) {
  const productsMap = new Map<string, any>();
  const validationErrors: string[] = [];

  rows.forEach((row, index) => {
    const slug = row.ProductSlug || row.Slug;
    if (!slug) {
      validationErrors.push(`Row ${index + 2}: ProductSlug is missing.`);
      return;
    }

    if (!productsMap.has(slug)) {
      productsMap.set(slug, {
        slug: slug,
        name: row.ProductName || row.Name || slug,
        category: row.Category,
        summary: row.Summary,
        description: row.Description,
        isActive: row.IsActive === true || row.IsActive === 'true' || row.IsActive === 1 || row.IsActive === 'TRUE',
        isFeatured: row.IsFeatured === true || row.IsFeatured === 'true' || row.IsFeatured === 1 || row.IsFeatured === 'TRUE',
        discountPercentage: Number(row.DiscountPercentage) || null,
        variants: []
      });
    }

    const product = productsMap.get(slug);
    const sku = row.VariantSKU || row.SKU;

    if (sku) {
        product.variants.push({
            sku: sku,
            name: row.VariantName || row.Name || sku,
            price: Number(row.Price) || 0,
            salePrice: row.SalePrice ? Number(row.SalePrice) : null,
            stockQuantity: row.StockQuantity !== undefined ? Number(row.StockQuantity) : 0,
            imageUrl: row.ImageUrl
        });
    }
  });

  return {
    products: Array.from(productsMap.values()),
    errors: validationErrors,
    totalRows: rows.length
  };
}
