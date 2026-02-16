import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
    constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) { }

    async create(email: string, password: string, username: string): Promise<User> {
        const user = new this.userModel({ email, password, username });
        return user.save();
    }

    async findByEmail(email: string): Promise<UserDocument | null> {
        return this.userModel.findOne({ email }).exec();
    }

    async findById(id: string): Promise<UserDocument | null> {
        return this.userModel.findById(id).exec();
    }

    async updateStreak(userId: string, streak: number, lastActiveDate: Date): Promise<void> {
        await this.userModel.findByIdAndUpdate(userId, { streak, lastActiveDate }).exec();
    }
}
