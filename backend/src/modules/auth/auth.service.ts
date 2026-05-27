import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma.js';
import { SignupInput, LoginInput } from './auth.schema.js';
import { generateTokens } from '../../utils/token.util.js';

export class AuthService {
  async signup(data: SignupInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (existingUser) {
      throw new Error('User already exists with this email');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const baseSlug = data.orgName.toLowerCase().replace(/\s+/g, '-');
    let slug = baseSlug;
    let counter = 1;

    while (await prisma.organization.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const organization = await prisma.organization.create({
      data: {
        name: data.orgName,
        slug: slug,
        users: {
          create: {
            email: data.email,
            password: hashedPassword,
            name: data.name,
            role: 'OWNER'
          }
        }
      },
      include: {
        users: true
      }
    });

    const user = organization.users[0]!;
    const tokens = generateTokens(user);

    return { user, organization, ...tokens };
  }

  async login(data: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: { organization: true }
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const tokens = generateTokens(user);

    return { user, organization: user.organization, ...tokens };
  }
}
