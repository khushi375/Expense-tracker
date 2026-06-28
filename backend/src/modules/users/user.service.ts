import { UserRepository } from './user.repository.js';
import { UserDocument } from './user.model.js';
import { NotFoundError, ForbiddenError } from '../../utils/errors.js';

const userRepository = new UserRepository();

export class UserService {
  async getProfile(userId: string): Promise<UserDocument> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile not found');
    }
    return user;
  }

  async updateProfile(userId: string, updateData: Partial<UserDocument>): Promise<UserDocument> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User profile not found');
    }

    // Demo account guard: recruiters shouldn't be blocked from theme toggling, but prevent changing email
    if (user.isDemo && updateData.email && updateData.email !== user.email) {
      throw new ForbiddenError('Email modification is disabled in Guest Recruiter Demo account');
    }

    const updated = await userRepository.update(userId, updateData);
    if (!updated) {
      throw new NotFoundError('User profile update failed');
    }
    return updated;
  }
}

export default UserService;
