import { prisma } from '../../lib/prisma.js';

export class OrganizationService {
  async getOrganization(id: string) {
    return await prisma.organization.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            products: true,
            customers: true,
          }
        }
      }
    });
  }

  async updateOrganization(id: string, data: any) {
    return await prisma.organization.update({
      where: { id },
      data,
    });
  }
}
