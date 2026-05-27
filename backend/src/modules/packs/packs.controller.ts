import { Request, Response } from 'express';
import { PackageService } from './packs.service.js';
import { createPackageTemplateSchema } from './packs.schema.js';

const packageService = new PackageService();

export const createTemplate = async (req: Request, res: Response) => {
  try {
    const validatedData = createPackageTemplateSchema.parse(req.body);
    const template = await packageService.createTemplate(req.organizationId as string, validatedData);
    res.status(201).json(template);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to create template' });
  }
};

export const getTemplates = async (req: Request, res: Response) => {
  try {
    const templates = await packageService.getTemplates(req.organizationId as string);
    res.status(200).json(templates);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch templates' });
  }
};

export const deleteTemplate = async (req: Request, res: Response) => {
  try {
    await packageService.deleteTemplate(req.organizationId as string, req.params.id as string);
    res.status(200).json({ message: 'Template deleted successfully' });
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to delete template' });
  }
};
