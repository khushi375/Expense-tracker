import { UserModel, UserDocument } from './user.model.js';

export class UserRepository {
  async findById(id: string): Promise<UserDocument | null> {
    return UserModel.findById(id).exec();
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return UserModel.findOne({ email: email.toLowerCase() }).exec();
  }

  async create(userData: Partial<UserDocument>): Promise<UserDocument> {
    const user = new UserModel(userData);
    return user.save();
  }

  async update(id: string, updateData: Partial<UserDocument>): Promise<UserDocument | null> {
    return UserModel.findByIdAndUpdate(id, updateData, { new: true, runValidators: true }).exec();
  }

  async delete(id: string): Promise<UserDocument | null> {
    return UserModel.findByIdAndDelete(id).exec();
  }
}

export default UserRepository;
