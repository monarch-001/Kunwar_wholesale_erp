import { prisma } from '../../lib/prisma.js';
import { CreatePackageTemplateInput } from './packs.schema.js';

export class PackageService {
  async createTemplate(organizationId: string, data: CreatePackageTemplateInput) {
    const totalPairs = data.breakdowns.reduce((sum, item) => sum + item.quantity, 0);

    return await prisma.packageTemplate.create({
      data: {
        name: data.name,
        organizationId,
        packageType: data.packageType,
        description: data.description,
        tags: data.tags,
        isActive: data.isActive,
        totalPairs,
        breakdowns: {
          create: data.breakdowns.map((b) => ({
            size: b.size,
            quantity: b.quantity,
          })),
        },
      },
      include: {
        breakdowns: true,
      },
    });
  }

  async getTemplates(organizationId: string) {
    return await prisma.packageTemplate.findMany({
      where: { organizationId },
      include: {
        breakdowns: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteTemplate(organizationId: string, id: string) {
    // Delete breakdowns first
    await prisma.packageBreakdown.deleteMany({
      where: { packageTemplateId: id },
    });
    return await prisma.packageTemplate.delete({
      where: { id, organizationId },
    });
  }

  async expandPackage(templateId: string, quantity: number) {
    const template = await prisma.packageTemplate.findUnique({
      where: { id: templateId },
      include: { breakdowns: true },
    });

    if (!template) {
      throw new Error('Package template not found');
    }

    return template.breakdowns.map((breakdown) => ({
      size: breakdown.size,
      quantity: breakdown.quantity * quantity,
    }));
  }
}
