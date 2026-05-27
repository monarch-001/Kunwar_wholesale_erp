import cloudinary from '../../config/cloudinary.js';
import { prisma } from '../../lib/prisma.js';

export class CatalogService {
  async generateProductCard(productId: string, organizationId: string) {
    const product = await prisma.product.findFirst({
      where: { id: productId, organizationId },
      include: { variants: true }
    });

    if (!product) throw new Error('Product not found');

    // Logic for generating image via Puppeteer would go here
    // For now, we mock the asset URL
    const mockAssetUrl = `https://res.cloudinary.com/demo/image/upload/v1/assets/${productId}.png`;

    return await prisma.catalogAsset.create({
      data: {
        productId,
        assetUrl: mockAssetUrl,
        assetType: 'CARD'
      }
    });
  }

  async getAssets(productId: string) {
    return await prisma.catalogAsset.findMany({
      where: { productId }
    });
  }
}
