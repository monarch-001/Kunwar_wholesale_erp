import { Request, Response } from 'express';
import { ReportsService } from './reports.service.js';

const reportsService = new ReportsService();

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const stats = await reportsService.getDashboardStats(req.organizationId as string);
    res.status(200).json(stats);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch dashboard stats' });
  }
};

export const getSalesReport = async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;
    const report = await reportsService.getSalesReport(
      req.organizationId as string,
      startDate as string,
      endDate as string
    );
    res.status(200).json(report);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch sales report' });
  }
};
