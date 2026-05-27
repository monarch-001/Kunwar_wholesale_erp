import { Request, Response } from 'express';
import { CustomerService } from './customers.service.js';
import { createCustomerSchema } from './customers.schema.js';

const customerService = new CustomerService();

export const createCustomer = async (req: Request, res: Response) => {
  try {
    const validatedData = createCustomerSchema.parse(req.body);
    const customer = await customerService.createCustomer(req.organizationId as string, validatedData);
    res.status(201).json(customer);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to create customer' });
  }
};

export const getCustomers = async (req: Request, res: Response) => {
  try {
    const result = await customerService.getCustomers(req.organizationId as string, req.query);
    res.status(200).json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch customers' });
  }
};

export const getCustomerById = async (req: Request, res: Response) => {
  try {
    const customer = await customerService.getCustomerById(req.organizationId as string, req.params.id as string);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.status(200).json(customer);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Failed to fetch customer' });
  }
};
