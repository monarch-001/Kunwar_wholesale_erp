import { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { signupSchema, loginSchema } from './auth.schema.js';

const authService = new AuthService();

export const signup = async (req: Request, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body);
    const result = await authService.signup(validatedData);

    res.cookie('accessToken', result.accessToken, { httpOnly: true, secure: false, sameSite: 'lax' });
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true, secure: false, sameSite: 'lax' });

    res.status(201).json({
      message: 'Signup successful',
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
      },
      organization: result.organization,
    });
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Signup failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const result = await authService.login(validatedData);

    res.cookie('accessToken', result.accessToken, { httpOnly: true, secure: false, sameSite: 'lax' });
    res.cookie('refreshToken', result.refreshToken, { httpOnly: true, secure: false, sameSite: 'lax' });

    res.status(200).json({
      message: 'Login successful',
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
        role: result.user.role,
      },
      organization: result.organization,
    });
  } catch (error: any) {
    res.status(401).json({ message: error.message || 'Login failed' });
  }
};

export const logout = (req: Request, res: Response) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.status(200).json({ message: 'Logout successful' });
};
