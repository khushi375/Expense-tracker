import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../users/user.repository.js';
import { CategoryRepository } from '../categories/category.repository.js';
import { env } from '../../config/env.js';
import {
  AuthenticationError,
  ConflictError,
  NotFoundError,
} from '../../utils/errors.js';
import { UserDocument } from '../users/user.model.js';

const userRepository = new UserRepository();
const categoryRepository = new CategoryRepository();

interface AuthResponse {
  user: UserDocument;
  token: string;
}

export class AuthService {
  async register(userData: Partial<UserDocument>): Promise<AuthResponse> {
    if (!userData.email || !userData.password || !userData.name) {
      throw new ConflictError('Name, email, and password are required');
    }

    const existingUser = await userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictError('A user with this email address already exists');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    // Create user
    const newUser = await userRepository.create({
      ...userData,
      password: hashedPassword,
      currency: userData.currency || 'INR',
      theme: userData.theme || 'dark',
      notifications: {
        email: true,
        push: true,
        weeklyReports: true,
      },
      isDemo: false,
    });

    // Automatically seed default system categories for the new user
    const systemCategories = await categoryRepository.findSystemCategories();
    for (const sysCat of systemCategories) {
      await categoryRepository.create({
        name: sysCat.name,
        type: sysCat.type,
        color: sysCat.color,
        icon: sysCat.icon,
        isSystem: false,
        user: newUser._id as any,
      });
    }

    const token = this.generateToken(newUser);
    return { user: newUser, token };
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    if (!user.password) {
      throw new AuthenticationError('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new AuthenticationError('Invalid email or password');
    }

    const token = this.generateToken(user);
    return { user, token };
  }

  async loginDemo(): Promise<AuthResponse> {
    const demoEmail = 'demo@expensetracker.pro';
    const user = await userRepository.findByEmail(demoEmail);
    if (!user) {
      throw new NotFoundError('Demo account has not been seeded yet. Please run seeders.');
    }

    const token = this.generateToken(user);
    return { user, token };
  }

  private generateToken(user: UserDocument): string {
    return jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
        isDemo: user.isDemo,
      },
      env.JWT_SECRET,
      {
        expiresIn: env.JWT_EXPIRES_IN as any,
      }
    );
  }
}

export default AuthService;
